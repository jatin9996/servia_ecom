"use client";

import { useMemo, useState } from "react";
import { DIAGNOSTIC_CHECK_LABELS } from "@/lib/shiprocket-diagnostic";

type CheckMap = Record<string, string>;

type Overview = {
  shippingMode: string;
  liveShippingActive: boolean;
  mpsEnabled: boolean;
  credentialsConfigured: boolean;
  execution?: string;
  checks: CheckMap;
  verifiedAt?: Record<string, string>;
  details?: Record<string, unknown>;
};

export function ShiprocketAccountVerification({ overview }: { overview: Overview }) {
  const [checks, setChecks] = useState<CheckMap>(overview.checks);
  const [verifiedAt, setVerifiedAt] = useState<Record<string, string>>(overview.verifiedAt ?? {});
  const [pending, setPending] = useState("");
  const [error, setError] = useState("");
  const [detail, setDetail] = useState<unknown>(overview.details ?? null);
  const [deliveryPincode, setDeliveryPincode] = useState("");
  const [declaredValue, setDeclaredValue] = useState("499");
  const [weightKg, setWeightKg] = useState("0.5");
  const [awb, setAwb] = useState("");
  const [shipmentId, setShipmentId] = useState("");

  const rows = useMemo(
    () =>
      DIAGNOSTIC_CHECK_LABELS.map(([key, label]) => ({
        key,
        label,
        value: checks[key] ?? "NOT TESTED",
        verifiedAt: verifiedAt[key] ?? "",
      })),
    [checks],
  );

  async function run(path: string, method: "GET" | "POST", body?: Record<string, unknown>) {
    setPending(path);
    setError("");
    const response = await fetch(`/api/admin/shipping/diagnostics${path}`, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    const json = (await response.json().catch(() => null)) as
      | Record<string, unknown>
      | { error?: string }
      | null;
    setPending("");
    if (!response.ok) {
      const payload = (json ?? {}) as Record<string, unknown>;
      const message =
        typeof payload.error === "string"
          ? payload.error
          : "Diagnostic request failed.";
      const classified = [
        typeof payload.failureKind === "string" ? `Failure: ${payload.failureKind}` : "",
        payload.upstreamStatus !== undefined && payload.upstreamStatus !== null
          ? `Shiprocket HTTP ${String(payload.upstreamStatus)}`
          : "",
        payload.applicationStatus !== undefined && payload.applicationStatus !== null
          ? `Application HTTP ${String(payload.applicationStatus)}`
          : "",
      ]
        .filter(Boolean)
        .join(". ");
      setError(classified ? `${message} ${classified}.` : message);
      setDetail(payload);
      if (path === "/auth") {
        setChecks((current) => ({
          ...current,
          accountAuthentication: "FAIL",
          apiTokenReceived: "FAIL",
        }));
        const stamp =
          typeof payload.requestedAt === "string"
            ? payload.requestedAt
            : new Date().toISOString();
        setVerifiedAt((current) => ({
          ...current,
          accountAuthentication: stamp,
          apiTokenReceived: stamp,
        }));
      }
      return;
    }
    const data = (json ?? {}) as Record<string, unknown>;
    setDetail(data);
    const nextChecks: CheckMap = {};
    for (const [key, value] of Object.entries(data)) {
      if (
        typeof value === "string" &&
        ["PASS", "FAIL", "MATCH", "MISMATCH", "AVAILABLE", "UNAVAILABLE", "NOT TESTED"].includes(
          value,
        )
      ) {
        nextChecks[key] = value;
      }
    }
    setChecks((current) => ({ ...current, ...nextChecks }));
    const stamp = typeof data.verifiedAt === "string" ? data.verifiedAt : new Date().toISOString();
    setVerifiedAt((current) => {
      const next = { ...current };
      for (const key of Object.keys(nextChecks)) next[key] = stamp;
      return next;
    });
  }

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
      <h2 className="font-headline text-headline-sm text-on-surface">
        Shiprocket Account Verification
      </h2>
      <p className="mt-1 font-body text-body-md text-on-surface-variant">
        Read-only account checks. Shipping stays in {overview.shippingMode} mode.
        Credentials and tokens never leave the API server.
      </p>
      <p className="mt-2 font-label text-label-sm text-on-surface-variant">
        Execution: actual Shiprocket account. Mocked automated tests are not shown here.
      </p>
      <p className="mt-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-label text-label-sm text-on-surface-variant">
        Live shipping active: {overview.liveShippingActive ? "yes" : "no"}. MPS enabled:{" "}
        {overview.mpsEnabled ? "yes" : "no"}.
      </p>
      <div className="mt-4 overflow-x-auto">
        <table className="min-w-full text-left">
          <thead>
            <tr className="font-label text-label-sm text-on-surface-variant">
              <th className="py-2 pr-4">Check</th>
              <th className="py-2 pr-4">Result</th>
              <th className="py-2">Verified at</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.key} className="border-t border-outline-variant">
                <td className="py-2 pr-4 font-body text-body-md text-on-surface">{row.label}</td>
                <td className="py-2 pr-4 font-label text-label-sm text-on-surface">{row.value}</td>
                <td className="py-2 font-label text-label-sm text-on-surface-variant">
                  {row.verifiedAt || "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
          disabled={Boolean(pending)}
          onClick={() => run("/auth", "POST")}
        >
          Test Authentication
        </button>
        <button
          type="button"
          className="rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
          disabled={Boolean(pending)}
          onClick={() => run("/pickup-locations", "GET")}
        >
          Fetch Pickup Locations
        </button>
        <button
          type="button"
          className="rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
          disabled={Boolean(pending)}
          onClick={() => run("/pickup-config", "POST")}
        >
          Verify Pickup Configuration
        </button>
        <button
          type="button"
          className="rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
          disabled={Boolean(pending)}
          onClick={() => run("/wallet", "GET")}
        >
          Check Wallet Balance
        </button>
      </div>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="font-label text-label-sm text-on-surface-variant">
          Delivery PIN
          <input
            className="mt-1 w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
            value={deliveryPincode}
            onChange={(event) => setDeliveryPincode(event.target.value)}
            inputMode="numeric"
            maxLength={6}
          />
        </label>
        <label className="font-label text-label-sm text-on-surface-variant">
          Declared value
          <input
            className="mt-1 w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
            value={declaredValue}
            onChange={(event) => setDeclaredValue(event.target.value)}
            inputMode="decimal"
          />
        </label>
        <label className="font-label text-label-sm text-on-surface-variant">
          Weight kg
          <input
            className="mt-1 w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
            value={weightKg}
            onChange={(event) => setWeightKg(event.target.value)}
            inputMode="decimal"
          />
        </label>
      </div>
      <button
        type="button"
        className="mt-3 rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
        disabled={Boolean(pending)}
        onClick={() =>
          run("/serviceability", "POST", {
            deliveryPincode,
            declaredValue: Number(declaredValue),
            weightKg: Number(weightKg),
          })
        }
      >
        Test Courier Serviceability
      </button>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="font-label text-label-sm text-on-surface-variant">
          Existing AWB
          <input
            className="mt-1 w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
            value={awb}
            onChange={(event) => setAwb(event.target.value)}
          />
        </label>
        <label className="font-label text-label-sm text-on-surface-variant">
          Existing shipment ID
          <input
            className="mt-1 w-full rounded-md border border-outline-variant bg-surface px-3 py-2 font-body text-body-md"
            value={shipmentId}
            onChange={(event) => setShipmentId(event.target.value)}
          />
        </label>
      </div>
      <button
        type="button"
        className="mt-3 rounded-full border border-primary px-3 py-1.5 font-label text-label-sm text-primary"
        disabled={Boolean(pending)}
        onClick={() =>
          run("/tracking", "POST", {
            awb: awb || undefined,
            shipmentId: shipmentId || undefined,
          })
        }
      >
        Test Existing Shipment Tracking
      </button>
      {pending ? (
        <p className="mt-3 font-label text-label-sm text-on-surface-variant">Running check…</p>
      ) : null}
      {error ? <p className="mt-3 font-body text-body-md text-error">{error}</p> : null}
      {detail ? (
        <pre className="mt-3 overflow-x-auto rounded-md bg-surface-low p-3 font-mono text-mono-sm text-on-surface">
          {JSON.stringify(detail, null, 2)}
        </pre>
      ) : null}
    </section>
  );
}
