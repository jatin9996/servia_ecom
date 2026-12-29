"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CouponForm() {
  const router = useRouter();
  const [error, setError] = useState("");

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/admin/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: form.get("code"),
        type: form.get("type"),
        value: Number(form.get("value")),
        minOrder: Number(form.get("minOrder")),
        ...(String(form.get("expiresAt") || "")
          ? { expiresAt: new Date(String(form.get("expiresAt"))).toISOString() }
          : {}),
        ...(form.get("maxUses") ? { maxUses: Number(form.get("maxUses")) } : {}),
        ...(form.get("maxDiscount") ? { maxDiscount: Number(form.get("maxDiscount")) } : {}),
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not create the code.");
      return;
    }
    formElement.reset();
    setError("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-5"
    >
      <input name="code" required placeholder="CODE" className="field" />
      <select name="type" className="field">
        <option value="PERCENT">Percent</option>
        <option value="FLAT">Flat ₹</option>
      </select>
      <input name="value" type="number" required placeholder="Value" className="field" />
      <input
        name="minOrder"
        type="number"
        required
        placeholder="Min order"
        className="field"
        defaultValue={0}
      />
      <input name="expiresAt" type="datetime-local" className="field" aria-label="Expires at" />
      <input name="maxUses" type="number" min={1} placeholder="Max uses" className="field" />
      <input
        name="maxDiscount"
        type="number"
        min={1}
        placeholder="Max discount ₹"
        className="field"
      />
      <button className="btn">Add code</button>
      {error ? (
        <p className="font-body text-body-md text-error sm:col-span-5">{error}</p>
      ) : null}
    </form>
  );
}

export function CouponToggle({ id, active }: { id: string; active: boolean }) {
  const router = useRouter();
  return (
    <button
      type="button"
      className="rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-primary"
      onClick={async () => {
        await fetch(`/api/admin/coupons/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ active: !active }),
        });
        router.refresh();
      }}
    >
      {active ? "Pause" : "Activate"}
    </button>
  );
}
