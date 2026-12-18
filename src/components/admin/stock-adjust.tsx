"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const TYPES = ["ADJUSTMENT", "RETURN", "DAMAGE", "SALE", "RESERVE", "RELEASE"] as const;

export function StockAdjust({ productId }: { productId: string }) {
  const router = useRouter();
  const [qty, setQty] = useState(1);
  const [reason, setReason] = useState("");
  const [type, setType] = useState<(typeof TYPES)[number]>("ADJUSTMENT");
  const [error, setError] = useState("");
  const [note, setNote] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");
    setNote("");
    const response = await fetch(`/api/admin/inventory/${productId}/adjust`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ qty, reason: reason.trim(), type }),
    });
    const data = (await response.json()) as { error?: string; stock?: number };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not adjust stock.");
      return;
    }
    setNote(typeof data.stock === "number" ? `Stock is now ${data.stock}.` : "Stock updated.");
    setReason("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg sm:grid-cols-2"
    >
      <div className="sm:col-span-2">
        <h2 className="font-title text-title-lg text-on-surface">Stock adjustment</h2>
        <p className="mt-1 font-label text-label-sm text-on-surface-variant">
          ADJUSTMENT uses a signed quantity. Other types use a positive amount: sales, damage, and
          reserves reduce stock; returns and releases add it.
        </p>
      </div>
      <div>
        <label className="label">Type</label>
        <select className="field" value={type} onChange={(event) => setType(event.target.value as (typeof TYPES)[number])}>
          {TYPES.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div>
        <label className="label">Quantity</label>
        <input
          type="number"
          className="field"
          value={qty}
          onChange={(event) => setQty(Number(event.target.value))}
          required
        />
      </div>
      <div className="sm:col-span-2">
        <label className="label">Reason</label>
        <input
          className="field"
          value={reason}
          minLength={2}
          maxLength={240}
          onChange={(event) => setReason(event.target.value)}
          required
          placeholder="Cycle count, damage, restock…"
        />
      </div>
      {error ? <p className="font-body text-body-md text-error sm:col-span-2">{error}</p> : null}
      {note ? <p className="font-body text-body-md text-primary sm:col-span-2">{note}</p> : null}
      <button className="btn w-fit" disabled={pending}>
        {pending ? "Saving…" : "Adjust stock"}
      </button>
    </form>
  );
}
