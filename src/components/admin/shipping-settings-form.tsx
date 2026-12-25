"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function ShippingSettingsForm({
  initial,
}: {
  initial: Record<string, string | number | boolean | string[]>;
}) {
  const router = useRouter();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const issues = Array.isArray(initial.issues) ? initial.issues : [];

  function set(key: string, value: string | number | boolean) {
    setValues((current) => ({ ...current, [key]: value }));
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/admin/shipping/settings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        pickupLocation: values.pickupLocation,
        pickupPincode: values.pickupPincode,
        pickupName: values.pickupName,
        pickupPhone: values.pickupPhone,
        pickupEmail: values.pickupEmail,
        pickupAddress: values.pickupAddress,
        pickupCity: values.pickupCity,
        pickupState: values.pickupState,
        packagingWeightGrams: Number(values.packagingWeightGrams),
        paddingCm: Number(values.paddingCm),
        maxPackageKg: Number(values.maxPackageKg),
        packagingType: String(values.packagingType ?? "STANDARD_CARTON"),
        packagingActive: values.packagingActive !== false,
        packagingLengthCm: Number(values.packagingLengthCm ?? 0),
        packagingBreadthCm: Number(values.packagingBreadthCm ?? 0),
        packagingHeightCm: Number(values.packagingHeightCm ?? 0),
        autoSync: Boolean(values.autoSync),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save settings.");
      return;
    }
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid max-w-3xl gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
      {[
        ["pickupLocation", "Pickup location nickname"],
        ["pickupPincode", "Pickup PIN code"],
        ["pickupName", "Pickup contact name"],
        ["pickupPhone", "Pickup phone"],
        ["pickupEmail", "Pickup email"],
        ["pickupAddress", "Pickup address"],
        ["pickupCity", "Pickup city"],
        ["pickupState", "Pickup state"],
        ["packagingType", "Packaging type"],
        ["packagingWeightGrams", "Packaging weight (g)"],
        ["paddingCm", "Padding (cm)"],
        ["maxPackageKg", "Max package (kg)"],
        ["packagingLengthCm", "Optional carton length (cm)"],
        ["packagingBreadthCm", "Optional carton breadth (cm)"],
        ["packagingHeightCm", "Optional carton height (cm)"],
      ].map(([key, label]) => (
        <label key={key} className="block">
          <span className="label">{label}</span>
          <input
            className="field"
            value={String(values[key] ?? "")}
            onChange={(event) => set(key, event.target.value)}
          />
        </label>
      ))}
      <p className="font-body text-body-md text-on-surface-variant">
        Packed shipment size is product measurements plus padding. Optional carton
        dimensions are stored centrally and stay separate from product size.
      </p>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={values.packagingActive !== false}
          onChange={(event) => set("packagingActive", event.target.checked)}
        />
        Packaging profile active
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={Boolean(values.autoSync)}
          onChange={(event) => set("autoSync", event.target.checked)}
        />
        Auto-sync paid and COD orders
      </label>
      {issues.length ? (
        <ul className="list-disc space-y-1 pl-5 font-body text-body-md text-error">
          {issues.map((issue) => (
            <li key={issue}>{issue}</li>
          ))}
        </ul>
      ) : null}
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
      <button className="btn w-fit" disabled={pending}>
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
