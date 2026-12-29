"use client";

import { useState } from "react";
import Link from "next/link";
import { DIAGNOSTIC_STATUSES } from "@/lib/shiprocket-diagnostic";
import { StatusBadge } from "@/components/ui/status-badge";
import { formatInrAmount, formatUserError } from "@/lib/format-error";

type CheckMap = Record<string, string>;

type PickupLocationRow = {
  pickupLocation: string;
  pincode: string;
  city: string;
  state: string;
  address?: string;
  primary?: boolean;
  status?: number | null;
};

type CourierRow = {
  courierId: number;
  courierName: string;
  rate?: number | string | null;
  freightCharge?: number | string | null;
  estimatedDeliveryDays?: string;
  etd?: string;
  chargeableWeight?: number | string | null;
  rtoCharges?: number | string | null;
  codCharges?: number | string | null;
};

type TrackingScan = {
  date?: string | null;
  status?: string | null;
  activity?: string | null;
  location?: string | null;
};

type Overview = {
  shippingMode: string;
  liveShippingActive: boolean;
  mpsEnabled: boolean;
  credentialsConfigured: boolean;
  execution?: string;
  checks: CheckMap;
  verifiedAt?: Record<string, string>;
  details?: Record<string, unknown>;
  readiness?: {
    authentication: string;
    registeredPickupLocation: string;
    pickupConfiguration: string;
    pickupPinMatch: string;
    walletBalance: string;
    serviceabilityVerification: string;
    liveShipmentReadiness: string;
    explanations: string[];
  };
};

type StepProgress = {
  id: string;
  label: string;
  status: "Pending" | "Running" | "Verified" | "Action required" | "Input required" | "Skipped";
  note?: string;
};

function fmtTime(iso?: string): string {
  if (!iso) return "Not checked yet";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Not checked yet";
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

export function ShiprocketAccountVerification({ overview }: { overview: Overview }) {
  const [checks, setChecks] = useState<CheckMap>(overview.checks);
  const [verifiedAt, setVerifiedAt] = useState<Record<string, string>>(overview.verifiedAt ?? {});
  const [readiness, setReadiness] = useState(overview.readiness);
  const [explanations, setExplanations] = useState<string[]>(overview.readiness?.explanations ?? []);
  const [pending, setPending] = useState("");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Structured operational views extracted cleanly from backend responses (zero raw JSON dumps)
  const [locations, setLocations] = useState<PickupLocationRow[]>(() => {
    const d = (overview.details?.pickupLocationsFetched ?? overview.details?.pickupConfiguration) as Record<string, unknown> | undefined;
    return Array.isArray(d?.locations) ? (d.locations as PickupLocationRow[]) : [];
  });
  const [warehouseInfo, setWarehouseInfo] = useState<{
    configuredNickname: string;
    configuredPincode: string;
    registeredNickname: string | null;
    registeredPincode: string | null;
    nicknameMatch: boolean | null;
    pinMatch: boolean | null;
    issues: string[];
  } | null>(() => {
    const d = overview.details?.pickupConfiguration as Record<string, unknown> | undefined;
    if (!d || typeof d.configuredPickupLocation !== "string") return null;
    const matched = (d.matchedLocation ?? null) as PickupLocationRow | null;
    return {
      configuredNickname: String(d.configuredPickupLocation ?? ""),
      configuredPincode: String(d.configuredPickupPincode ?? ""),
      registeredNickname: matched?.pickupLocation ?? null,
      registeredPincode: matched?.pincode ?? null,
      nicknameMatch: d.configuredPickupNickname === "MATCH" ? true : d.configuredPickupNickname === "MISMATCH" ? false : null,
      pinMatch: d.pickupPinVerification === "MATCH" ? true : d.pickupPinVerification === "MISMATCH" ? false : null,
      issues: Array.isArray(d.configurationIssues) ? d.configurationIssues.map(String) : [],
    };
  });
  const [walletInfo, setWalletInfo] = useState<{
    amount: number | null;
    state: string;
    verifiedAt?: string;
    note?: string;
  }>(() => {
    const w = overview.details?.walletBalance as Record<string, unknown> | undefined;
    const rawAmt = w?.balanceAmount;
    const parsed = rawAmt !== undefined && rawAmt !== null && String(rawAmt).trim() !== "" ? Number(rawAmt) : NaN;
    if (Number.isFinite(parsed)) {
      return {
        amount: parsed,
        state: parsed > 0 ? "Available balance" : "Zero balance",
        verifiedAt: typeof w?.verifiedAt === "string" ? w.verifiedAt : undefined,
      };
    }
    return {
      amount: null,
      state: overview.checks.walletAccessible === "FAIL" ? "Provider unavailable" : "Balance verification pending",
      verifiedAt: overview.verifiedAt?.walletBalance,
    };
  });

  // Courier Serviceability form
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [declaredValue, setDeclaredValue] = useState("499");
  const [weightKg, setWeightKg] = useState("0.5");
  const [paymentMethod, setPaymentMethod] = useState<"prepaid" | "cod">("prepaid");
  const [serviceabilityError, setServiceabilityError] = useState("");
  const [couriers, setCouriers] = useState<CourierRow[]>([]);
  const [serviceabilitySummary, setServiceabilitySummary] = useState("");

  // Shipment Tracking form
  const [awb, setAwb] = useState("");
  const [shipmentId, setShipmentId] = useState("");
  const [trackingError, setTrackingError] = useState("");
  const [trackingResult, setTrackingResult] = useState<{
    currentStatus: string | null;
    courierName: string | null;
    estimatedDelivery: string | null;
    message: string;
    scans: TrackingScan[];
  } | null>(null);

  // Run All Checks sequential tracker
  const [runSteps, setRunSteps] = useState<StepProgress[]>([]);

  function ingestResponse(data: Record<string, unknown>, path: string) {
    const nextChecks: CheckMap = {};
    for (const [key, value] of Object.entries(data)) {
      if (
        typeof value === "string" &&
        DIAGNOSTIC_STATUSES.includes(value as (typeof DIAGNOSTIC_STATUSES)[number])
      ) {
        nextChecks[key] = value;
      }
    }
    if (Object.keys(nextChecks).length > 0) {
      setChecks((current) => ({ ...current, ...nextChecks }));
      const stamp = typeof data.verifiedAt === "string" ? data.verifiedAt : new Date().toISOString();
      setVerifiedAt((current) => {
        const next = { ...current };
        for (const key of Object.keys(nextChecks)) next[key] = stamp;
        return next;
      });
    }
    if (data.readiness && typeof data.readiness === "object") {
      const nextReadiness = data.readiness as Overview["readiness"];
      setReadiness(nextReadiness);
      setExplanations(nextReadiness?.explanations ?? []);
    }
    if (Array.isArray(data.locations)) {
      setLocations(data.locations as PickupLocationRow[]);
    }
    if (path === "/pickup-config" && typeof data.configuredPickupLocation === "string") {
      const matched = (data.matchedLocation ?? null) as PickupLocationRow | null;
      setWarehouseInfo({
        configuredNickname: String(data.configuredPickupLocation ?? ""),
        configuredPincode: String(data.configuredPickupPincode ?? ""),
        registeredNickname: matched?.pickupLocation ?? null,
        registeredPincode: matched?.pincode ?? null,
        nicknameMatch: data.configuredPickupNickname === "MATCH" ? true : data.configuredPickupNickname === "MISMATCH" ? false : null,
        pinMatch: data.pickupPinVerification === "MATCH" ? true : data.pickupPinVerification === "MISMATCH" ? false : null,
        issues: Array.isArray(data.configurationIssues) ? data.configurationIssues.map(String) : [],
      });
    }
    if (path === "/wallet") {
      const rawAmt = data.balanceAmount;
      const parsed = rawAmt !== undefined && rawAmt !== null && String(rawAmt).trim() !== "" ? Number(rawAmt) : NaN;
      if (Number.isFinite(parsed)) {
        setWalletInfo({
          amount: parsed,
          state: parsed > 0 ? "Available balance" : "Zero balance",
          verifiedAt: typeof data.verifiedAt === "string" ? data.verifiedAt : new Date().toISOString(),
          note: parsed > 0 ? "Sufficient for shipping label bookings." : "Top up your carrier wallet before booking pickups.",
        });
      } else {
        setWalletInfo({
          amount: null,
          state: "Unavailable",
          verifiedAt: new Date().toISOString(),
          note: "Carrier wallet balance was not returned.",
        });
      }
    }
    if (path === "/serviceability") {
      const list = Array.isArray(data.couriers) ? (data.couriers as CourierRow[]) : [];
      setCouriers(list);
      setServiceabilitySummary(
        list.length > 0
          ? `${list.length} courier${list.length === 1 ? "" : "s"} available for ${String(data.deliveryPincode ?? deliveryPincode)} (${data.cod === true ? "Cash on delivery" : "Prepaid"}).`
          : "No couriers are currently available for this route.",
      );
    }
    if (path === "/tracking") {
      setTrackingResult({
        currentStatus: typeof data.currentStatus === "string" ? data.currentStatus : null,
        courierName: typeof data.courierName === "string" ? data.courierName : null,
        estimatedDelivery: typeof data.estimatedDelivery === "string" ? data.estimatedDelivery : null,
        message: typeof data.message === "string" ? data.message : "Tracking status retrieved.",
        scans: Array.isArray(data.scans) ? (data.scans as TrackingScan[]) : [],
      });
    }
  }

  async function refreshOverview(silent = false) {
    if (!silent) {
      setPending("/overview");
      setError("");
    }
    const response = await fetch("/api/admin/shipping/diagnostics", { method: "GET" });
    const json = (await response.json().catch(() => null)) as Overview | null;
    if (!silent) setPending("");
    if (!response.ok || !json) {
      if (!silent) setError("Could not refresh shipping account status.");
      return false;
    }
    setChecks(json.checks);
    setVerifiedAt(json.verifiedAt ?? {});
    setReadiness(json.readiness);
    setExplanations(json.readiness?.explanations ?? []);
    if (!silent) setNotice("Account status refreshed.");
    return true;
  }

  async function runSingle(
    path: string,
    method: "GET" | "POST",
    body?: Record<string, unknown>,
    opts: { keepPending?: boolean } = {},
  ): Promise<{ ok: boolean; status: number; message?: string }> {
    if (!opts.keepPending) {
      setPending(path);
      setError("");
      setNotice("");
    }
    const response = await fetch(`/api/admin/shipping/diagnostics${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
    if (!opts.keepPending) setPending("");

    if (!response.ok) {
      const friendly =
        response.status === 429
          ? "Too many verification requests were sent. Please wait a minute and try again."
          : formatUserError(json, "Could not complete this verification check.");
      if (path === "/auth") {
        const stamp = new Date().toISOString();
        setChecks((c) => ({ ...c, accountAuthentication: "FAIL", apiTokenReceived: "FAIL" }));
        setVerifiedAt((v) => ({ ...v, accountAuthentication: stamp, apiTokenReceived: stamp }));
      }
      if (path === "/wallet") {
        setWalletInfo({
          amount: null,
          state: response.status === 503 ? "Provider unavailable" : "Account unavailable",
          verifiedAt: new Date().toISOString(),
          note: friendly,
        });
      }
      if (!opts.keepPending) setError(friendly);
      return { ok: false, status: response.status, message: friendly };
    }

    if (json) ingestResponse(json, path);
    if (!opts.keepPending) {
      void refreshOverview(true);
    }
    return { ok: true, status: response.status };
  }

  function validateServiceabilityInput(): { ok: true; payload: Record<string, unknown> } | { ok: false; error: string } {
    const pin = deliveryPincode.trim();
    const val = Number(declaredValue);
    const wt = Number(weightKg);
    if (!/^\d{6}$/.test(pin)) {
      return { ok: false, error: "Enter a valid 6-digit delivery PIN code." };
    }
    if (!Number.isFinite(val) || val < 1) {
      return { ok: false, error: "Declared order value must be at least ₹1." };
    }
    if (!Number.isFinite(wt) || wt < 0.05) {
      return { ok: false, error: "Package weight must be at least 0.05 kg." };
    }
    return {
      ok: true,
      payload: {
        deliveryPincode: pin,
        declaredValue: val,
        weightKg: wt,
        cod: paymentMethod === "cod",
      },
    };
  }

  async function submitServiceability(event: React.FormEvent) {
    event.preventDefault();
    setServiceabilityError("");
    setServiceabilitySummary("");
    const check = validateServiceabilityInput();
    if (!check.ok) {
      setServiceabilityError(check.error);
      return;
    }
    const res = await runSingle("/serviceability", "POST", check.payload);
    if (!res.ok) setServiceabilityError(res.message ?? "Could not check delivery availability.");
  }

  async function submitTracking(event: React.FormEvent) {
    event.preventDefault();
    setTrackingError("");
    setTrackingResult(null);
    const trimmedAwb = awb.trim();
    const trimmedShipmentId = shipmentId.trim();
    if (!trimmedAwb && !trimmedShipmentId) {
      setTrackingError("Enter an existing AWB number or shipment ID to track.");
      return;
    }
    if (trimmedAwb && trimmedAwb.length < 6) {
      setTrackingError("AWB number must be at least 6 characters.");
      return;
    }
    if (trimmedShipmentId && !/^\d+$/.test(trimmedShipmentId)) {
      setTrackingError("Shipment ID must contain digits only.");
      return;
    }
    const res = await runSingle("/tracking", "POST", {
      ...(trimmedAwb ? { awb: trimmedAwb } : {}),
      ...(trimmedShipmentId ? { shipmentId: trimmedShipmentId } : {}),
    });
    if (!res.ok) setTrackingError(res.message ?? "Could not retrieve tracking details.");
  }

  async function runAllChecks() {
    setError("");
    setNotice("");
    setServiceabilityError("");
    setTrackingError("");
    setPending("ALL");

    const initial: StepProgress[] = [
      { id: "auth", label: "Verify carrier connection", status: "Pending" },
      { id: "locations", label: "Refresh pickup locations", status: "Pending" },
      { id: "warehouse", label: "Verify warehouse and PIN code", status: "Pending" },
      { id: "wallet", label: "Check wallet balance", status: "Pending" },
      { id: "serviceability", label: "Check delivery availability", status: "Pending" },
      { id: "tracking", label: "Track existing shipment", status: "Pending" },
      { id: "overview", label: "Refresh account overview", status: "Pending" },
    ];
    setRunSteps(initial);
    const updateStep = (id: string, status: StepProgress["status"], note?: string) => {
      setRunSteps((prev) => prev.map((s) => (s.id === id ? { ...s, status, note } : s)));
    };

    try {
      // 1. Auth
      updateStep("auth", "Running");
      const authRes = await runSingle("/auth", "POST", undefined, { keepPending: true });
      if (!authRes.ok) {
        updateStep("auth", "Action required", authRes.message);
        for (const id of ["locations", "warehouse", "wallet", "serviceability", "tracking"]) {
          updateStep(id, "Skipped", "Stopped because carrier authentication did not succeed.");
        }
        await refreshOverview(true);
        updateStep("overview", "Verified");
        setError(authRes.message ?? "Verification stopped at connection check.");
        return;
      }
      updateStep("auth", "Verified");

      // 2. Pickup Locations
      updateStep("locations", "Running");
      const locRes = await runSingle("/pickup-locations", "GET", undefined, { keepPending: true });
      if (locRes.status === 429) {
        updateStep("locations", "Action required", locRes.message);
        setError(locRes.message ?? "Rate limit reached. Please try again shortly.");
        return;
      }
      updateStep("locations", locRes.ok ? "Verified" : "Action required", locRes.message);

      // 3. Warehouse & PIN
      if (locRes.ok) {
        updateStep("warehouse", "Running");
        const whRes = await runSingle("/pickup-config", "POST", undefined, { keepPending: true });
        updateStep("warehouse", whRes.ok ? "Verified" : "Action required", whRes.message);
      } else {
        updateStep("warehouse", "Skipped", "Skipped because pickup locations could not be loaded.");
      }

      // 4. Wallet (independent check)
      updateStep("wallet", "Running");
      const walRes = await runSingle("/wallet", "GET", undefined, { keepPending: true });
      updateStep("wallet", walRes.ok ? "Verified" : "Action required", walRes.message);

      // 5. Serviceability (only if valid input provided)
      const svcValid = validateServiceabilityInput();
      if (!svcValid.ok) {
        updateStep("serviceability", "Input required", "Enter delivery PIN, value, and weight to verify routes.");
      } else {
        updateStep("serviceability", "Running");
        const svcRes = await runSingle("/serviceability", "POST", svcValid.payload, { keepPending: true });
        updateStep("serviceability", svcRes.ok ? "Verified" : "Action required", svcRes.message);
      }

      // 6. Optional tracking
      if (!awb.trim() && !shipmentId.trim()) {
        updateStep("tracking", "Skipped", "Optional — enter an existing AWB or shipment ID to verify tracking.");
      } else {
        updateStep("tracking", "Running");
        const trkRes = await runSingle(
          "/tracking",
          "POST",
          {
            ...(awb.trim() ? { awb: awb.trim() } : {}),
            ...(shipmentId.trim() ? { shipmentId: shipmentId.trim() } : {}),
          },
          { keepPending: true },
        );
        updateStep("tracking", trkRes.ok ? "Verified" : "Action required", trkRes.message);
      }

      // 7. Refresh Overview
      updateStep("overview", "Running");
      await refreshOverview(true);
      updateStep("overview", "Verified");
      setNotice("Account checks completed.");
    } finally {
      setPending("");
    }
  }

  const busy = Boolean(pending);
  const pinStatusMessage =
    warehouseInfo?.nicknameMatch === false
      ? "Pickup PIN could not be verified because the configured warehouse nickname does not match any registered location."
      : warehouseInfo?.pinMatch === false
        ? "Actual PIN mismatch: the configured pickup PIN differs from the registered Shiprocket warehouse PIN."
        : warehouseInfo?.pinMatch === true
          ? "Configured warehouse nickname and pickup PIN match your registered location."
          : null;

  return (
    <div className="flex flex-col gap-gutter-lg">
      {/* Top Action Bar */}
      <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge
              status={checks.accountAuthentication}
              label={
                checks.accountAuthentication === "PASS"
                  ? "Connected"
                  : checks.accountAuthentication === "FAIL"
                    ? "Action required"
                    : "Awaiting verification"
              }
            />
            <StatusBadge
              status={overview.liveShippingActive ? "ACTIVE" : "UNAVAILABLE"}
              label={
                overview.liveShippingActive
                  ? "Carrier bookings active"
                  : "Carrier bookings unavailable"
              }
            />
            <StatusBadge
              status={readiness?.liveShipmentReadiness ?? checks.liveShipmentReadiness}
              label={
                (readiness?.liveShipmentReadiness ?? checks.liveShipmentReadiness) === "READY"
                  ? "Ready for dispatch"
                  : "Setup required"
              }
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              className="btn"
              disabled={busy}
              onClick={() => void runAllChecks()}
            >
              {pending === "ALL" ? "Running checks…" : "Run All Checks"}
            </button>
            <button
              type="button"
              className="btn-line"
              disabled={busy}
              onClick={() => void refreshOverview(false)}
            >
              {pending === "/overview" ? "Refreshing…" : "Refresh Status"}
            </button>
          </div>
        </div>

        {error ? (
          <p role="alert" className="rounded-lg border border-error/30 bg-error/5 px-3.5 py-2.5 font-body text-body-md text-error">
            {error}
          </p>
        ) : null}
        {notice ? (
          <p role="status" className="rounded-lg border border-success/30 bg-success/10 px-3.5 py-2.5 font-body text-body-md text-success">
            {notice}
          </p>
        ) : null}

        {runSteps.length > 0 ? (
          <ol className="grid gap-2 border-t border-outline-variant pt-4 sm:grid-cols-2 lg:grid-cols-3">
            {runSteps.map((step) => (
              <li
                key={step.id}
                className="flex flex-col gap-1 rounded-lg border border-outline-variant bg-surface-low/50 p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-label text-label-sm font-medium text-on-surface">
                    {step.label}
                  </span>
                  <StatusBadge
                    status={step.status === "Running" ? "PROCESSING" : step.status}
                    label={step.status}
                  />
                </div>
                {step.note ? (
                  <p className="font-label text-[11px] text-on-surface-variant">{step.note}</p>
                ) : null}
              </li>
            ))}
          </ol>
        ) : null}
      </section>

      {/* Account Overview Metrics */}
      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-label text-label-sm text-on-surface-variant">Connection status</p>
          <div className="mt-2">
            <StatusBadge
              status={checks.accountAuthentication}
              label={
                checks.accountAuthentication === "PASS"
                  ? "Connected"
                  : overview.credentialsConfigured
                    ? checks.accountAuthentication === "FAIL"
                      ? "Failed"
                      : "Awaiting verification"
                    : "Configuration required"
              }
            />
          </div>
          <p className="mt-2 font-label text-[11px] text-on-surface-variant">
            Last verified: {fmtTime(verifiedAt.accountAuthentication)}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-label text-label-sm text-on-surface-variant">Registered pickup</p>
          <div className="mt-2">
            <StatusBadge
              status={checks.registeredPickupLocation}
              label={
                checks.registeredPickupLocation === "PASS"
                  ? `${locations.length || 1} verified`
                  : checks.registeredPickupLocation === "BLOCKED"
                    ? "Action required"
                    : "Awaiting verification"
              }
            />
          </div>
          <p className="mt-2 font-label text-[11px] text-on-surface-variant">
            Last verified: {fmtTime(verifiedAt.registeredPickupLocation)}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-label text-label-sm text-on-surface-variant">Wallet balance</p>
          <p className="mt-1.5 font-headline text-headline-md tabular-nums text-on-surface">
            {walletInfo.amount !== null ? formatInrAmount(walletInfo.amount) : "Unavailable"}
          </p>
          <p className="mt-1 font-label text-[11px] text-on-surface-variant">
            {walletInfo.state} · {fmtTime(walletInfo.verifiedAt)}
          </p>
        </div>

        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-label text-label-sm text-on-surface-variant">Delivery &amp; tracking</p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            <StatusBadge
              status={checks.courierAvailability}
              label={
                checks.courierAvailability === "AVAILABLE"
                  ? "Couriers available"
                  : checks.courierAvailability === "UNAVAILABLE"
                    ? "Unavailable"
                    : "Not checked"
              }
            />
            <StatusBadge
              status={checks.trackingApi}
              label={
                checks.trackingApi === "PASS"
                  ? "Tracking verified"
                  : checks.trackingApi === "FAIL"
                    ? "Tracking unavailable"
                    : "Tracking optional"
              }
            />
          </div>
          <p className="mt-2 font-label text-[11px] text-on-surface-variant">
            Last checked: {fmtTime(verifiedAt.courierServiceability ?? verifiedAt.trackingApi)}
          </p>
        </div>
      </section>

      {/* Individual Read-Only Actions */}
      <section className="flex flex-wrap gap-2">
        <button
          type="button"
          className="btn-line"
          disabled={busy}
          onClick={() => void runSingle("/auth", "POST")}
        >
          {pending === "/auth" ? "Verifying…" : "Verify Connection"}
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={busy}
          onClick={() => void runSingle("/pickup-locations", "GET")}
        >
          {pending === "/pickup-locations" ? "Loading…" : "Refresh Pickup Locations"}
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={busy}
          onClick={() => void runSingle("/pickup-config", "POST")}
        >
          {pending === "/pickup-config" ? "Verifying…" : "Verify Warehouse"}
        </button>
        <button
          type="button"
          className="btn-line"
          disabled={busy}
          onClick={() => void runSingle("/wallet", "GET")}
        >
          {pending === "/wallet" ? "Checking…" : "Check Wallet Balance"}
        </button>
      </section>

      {/* Warehouse Verification Comparison Card */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-5">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-title text-title-lg text-on-surface">Warehouse verification</h2>
            <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
              Compare your saved shipping settings against the registered Shiprocket pickup location.
            </p>
          </div>
          <Link href="/admin/shipping/settings" className="btn-line shrink-0 text-xs">
            Edit Warehouse Settings
          </Link>
        </div>

        {warehouseInfo ? (
          <div className="mt-4 space-y-3">
            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-lg border border-outline-variant bg-surface-low/40 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
                  Warehouse nickname
                </p>
                <dl className="mt-2 space-y-1.5 font-body text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-variant">Configured</dt>
                    <dd className="font-mono text-on-surface">{warehouseInfo.configuredNickname || "Not set"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-variant">Registered</dt>
                    <dd className="font-mono text-on-surface">{warehouseInfo.registeredNickname ?? "No matching location"}</dd>
                  </div>
                </dl>
                <div className="mt-2.5">
                  <StatusBadge
                    status={warehouseInfo.nicknameMatch === true ? "MATCH" : warehouseInfo.nicknameMatch === false ? "MISMATCH" : "NOT TESTED"}
                  />
                </div>
              </div>

              <div className="rounded-lg border border-outline-variant bg-surface-low/40 p-3.5">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
                  Pickup PIN code
                </p>
                <dl className="mt-2 space-y-1.5 font-body text-body-md">
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-variant">Configured</dt>
                    <dd className="font-mono text-on-surface">{warehouseInfo.configuredPincode || "Not set"}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-on-surface-variant">Registered</dt>
                    <dd className="font-mono text-on-surface">{warehouseInfo.registeredPincode ?? "Cannot verify"}</dd>
                  </div>
                </dl>
                <div className="mt-2.5">
                  <StatusBadge
                    status={
                      warehouseInfo.nicknameMatch === false
                        ? "UNAVAILABLE"
                        : warehouseInfo.pinMatch === true
                          ? "MATCH"
                          : warehouseInfo.pinMatch === false
                            ? "MISMATCH"
                            : "NOT TESTED"
                    }
                    label={
                      warehouseInfo.nicknameMatch === false
                        ? "Unverified (nickname mismatch)"
                        : undefined
                    }
                  />
                </div>
              </div>
            </div>
            {pinStatusMessage ? (
              <p className="font-body text-body-md text-on-surface-variant">{pinStatusMessage}</p>
            ) : null}
            {warehouseInfo.issues.length > 0 ? (
              <ul className="list-disc space-y-1 pl-5 font-label text-label-sm text-error">
                {warehouseInfo.issues.map((issue) => (
                  <li key={issue}>{issue}</li>
                ))}
              </ul>
            ) : null}
          </div>
        ) : (
          <p className="mt-3 font-body text-body-md text-on-surface-variant">
            Click <strong>Verify Warehouse</strong> to compare your saved pickup nickname and PIN code with your registered Shiprocket locations.
          </p>
        )}

        {locations.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[540px] text-left">
              <thead className="border-b border-outline-variant font-mono text-[11px] uppercase text-on-surface-variant">
                <tr>
                  <th className="py-2 pr-4">Nickname</th>
                  <th className="py-2 pr-4">PIN code</th>
                  <th className="py-2 pr-4">City / State</th>
                  <th className="py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {locations.map((loc) => (
                  <tr key={`${loc.pickupLocation}-${loc.pincode}`} className="border-t border-outline-variant/60">
                    <td className="py-2.5 pr-4 font-mono text-mono-sm text-on-surface">{loc.pickupLocation}</td>
                    <td className="py-2.5 pr-4 font-mono text-mono-sm text-on-surface">{loc.pincode}</td>
                    <td className="py-2.5 pr-4 font-body text-body-md text-on-surface-variant">
                      {[loc.city, loc.state].filter(Boolean).join(", ") || "—"}
                    </td>
                    <td className="py-2.5">
                      <StatusBadge
                        status={loc.status === 1 || loc.status === null ? "ACTIVE" : "PENDING"}
                        label={loc.primary ? "Primary" : "Registered"}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}

        {explanations.length > 0 ? (
          <div className="mt-4 border-t border-outline-variant pt-3">
            <p className="font-label text-label-sm font-medium text-on-surface">Recommended actions</p>
            <ul className="mt-1.5 list-disc space-y-1 pl-5 font-body text-body-md text-on-surface-variant">
              {explanations.map((item) => (
                <li key={item}>{formatUserError(item, item)}</li>
              ))}
            </ul>
          </div>
        ) : null}
      </section>

      {/* Delivery Availability (Serviceability) */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-5">
        <h2 className="font-title text-title-lg text-on-surface">Check delivery availability</h2>
        <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
          Check serviceable couriers, estimated delivery time, and shipping rates for a route.
        </p>
        <form onSubmit={(e) => void submitServiceability(e)} className="mt-4 space-y-3" noValidate>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="font-label text-label-sm text-on-surface-variant">
              Delivery PIN code
              <input
                className="field mt-1"
                value={deliveryPincode}
                onChange={(event) => setDeliveryPincode(event.target.value)}
                inputMode="numeric"
                maxLength={6}
                placeholder="e.g. 110001"
              />
            </label>
            <label className="font-label text-label-sm text-on-surface-variant">
              Declared value (INR)
              <input
                className="field mt-1"
                value={declaredValue}
                onChange={(event) => setDeclaredValue(event.target.value)}
                inputMode="decimal"
                placeholder="499"
              />
            </label>
            <label className="font-label text-label-sm text-on-surface-variant">
              Package weight (kg)
              <input
                className="field mt-1"
                value={weightKg}
                onChange={(event) => setWeightKg(event.target.value)}
                inputMode="decimal"
                placeholder="0.5"
              />
            </label>
            <label className="font-label text-label-sm text-on-surface-variant">
              Payment method
              <select
                className="field mt-1"
                value={paymentMethod}
                onChange={(event) => setPaymentMethod(event.target.value as "prepaid" | "cod")}
              >
                <option value="prepaid">Prepaid</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </label>
          </div>
          {serviceabilityError ? (
            <p role="alert" className="font-label text-label-sm text-error">{serviceabilityError}</p>
          ) : null}
          {serviceabilitySummary ? (
            <p role="status" className="font-label text-label-sm text-success">{serviceabilitySummary}</p>
          ) : null}
          <button type="submit" className="btn-line" disabled={busy}>
            {pending === "/serviceability" ? "Checking routes…" : "Check Delivery Availability"}
          </button>
        </form>

        {couriers.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[600px] text-left">
              <thead className="border-b border-outline-variant font-mono text-[11px] uppercase text-on-surface-variant">
                <tr>
                  <th className="py-2 pr-4">Courier</th>
                  <th className="py-2 pr-4">ETA</th>
                  <th className="py-2 pr-4">Shipping price</th>
                  <th className="py-2 pr-4">Weight</th>
                  <th className="py-2">Payment</th>
                </tr>
              </thead>
              <tbody>
                {couriers.map((c) => (
                  <tr key={c.courierId} className="border-t border-outline-variant/60">
                    <td className="py-2.5 pr-4 font-title text-title-sm text-on-surface">{c.courierName}</td>
                    <td className="py-2.5 pr-4 font-body text-body-md text-on-surface-variant">
                      {c.etd || (c.estimatedDeliveryDays ? `${c.estimatedDeliveryDays} days` : "—")}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-mono-sm tabular-nums text-on-surface">
                      {formatInrAmount(c.rate ?? c.freightCharge)}
                    </td>
                    <td className="py-2.5 pr-4 font-mono text-mono-sm text-on-surface-variant">
                      {c.chargeableWeight != null ? `${c.chargeableWeight} kg` : "—"}
                    </td>
                    <td className="py-2.5 font-label text-label-sm text-on-surface-variant">
                      {paymentMethod === "cod" ? "COD eligible" : "Prepaid"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </section>

      {/* Shipment Tracking */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-5">
        <h2 className="font-title text-title-lg text-on-surface">Track shipment</h2>
        <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
          Look up an existing carrier AWB number or shipment ID. No shipments are created by this check.
        </p>
        <form onSubmit={(e) => void submitTracking(e)} className="mt-4 space-y-3" noValidate>
          <div className="grid gap-3 md:grid-cols-2">
            <label className="font-label text-label-sm text-on-surface-variant">
              Existing AWB number
              <input
                className="field mt-1"
                value={awb}
                onChange={(event) => setAwb(event.target.value)}
                placeholder="e.g. 788830567028"
              />
            </label>
            <label className="font-label text-label-sm text-on-surface-variant">
              Existing shipment ID
              <input
                className="field mt-1"
                value={shipmentId}
                onChange={(event) => setShipmentId(event.target.value)}
                inputMode="numeric"
                placeholder="e.g. 16104408"
              />
            </label>
          </div>
          {trackingError ? (
            <p role="alert" className="font-label text-label-sm text-error">{trackingError}</p>
          ) : null}
          <button type="submit" className="btn-line" disabled={busy}>
            {pending === "/tracking" ? "Looking up…" : "Track Shipment"}
          </button>
        </form>

        {trackingResult ? (
          <div className="mt-4 rounded-lg border border-outline-variant bg-surface-low/40 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-title text-title-md text-on-surface">
                {trackingResult.courierName ?? "Shipment status"}
              </p>
              <StatusBadge
                status={trackingResult.currentStatus ?? "INFO"}
                label={trackingResult.currentStatus ?? "Retrieved"}
              />
            </div>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              {trackingResult.message}
              {trackingResult.estimatedDelivery ? ` · Estimated delivery: ${trackingResult.estimatedDelivery}` : ""}
            </p>
            {trackingResult.scans.length > 0 ? (
              <ol className="mt-3 space-y-2 border-t border-outline-variant pt-3">
                {trackingResult.scans.map((scan, idx) => (
                  <li key={`${scan.date ?? idx}-${idx}`} className="font-label text-label-sm text-on-surface-variant">
                    <span className="font-medium text-on-surface">{scan.activity || scan.status || "Update"}</span>
                    {scan.location ? ` · ${scan.location}` : ""}
                    {scan.date ? ` · ${scan.date}` : ""}
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        ) : null}
      </section>
    </div>
  );
}
