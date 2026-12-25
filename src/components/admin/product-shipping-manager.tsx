"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ProductShippingRow } from "@/server/data";

const GST_SLABS = [0, 5, 12, 18, 28];

function formatDate(value: string | Date | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN");
}

export function ProductShippingManager({
  products,
}: {
  products: ProductShippingRow[];
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pendingId, setPendingId] = useState("");
  const [audit, setAudit] = useState<
    Record<
      string,
      Array<{
        id: string;
        action: string;
        note: string | null;
        importSource?: string | null;
        importBatchId?: string | null;
        createdAt: string;
      }>
    >
  >({});

  async function save(product: ProductShippingRow, form: HTMLFormElement) {
    const data = new FormData(form);
    setPendingId(product.id);
    setError("");
    const response = await fetch(`/api/admin/products/${product.id}/shipping-data`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        weightGrams: Number(data.get("weightGrams")),
        lengthCm: Number(data.get("lengthCm")),
        breadthCm: Number(data.get("breadthCm")),
        heightCm: Number(data.get("heightCm")),
        hsn: String(data.get("hsn") || ""),
        gstPercent: Number(data.get("gstPercent")),
      }),
    });
    const payload = (await response.json()) as { error?: string };
    setPendingId("");
    if (!response.ok) {
      setError(payload.error ?? "Could not save shipping data.");
      return;
    }
    router.refresh();
  }

  async function act(productId: string, path: string) {
    setPendingId(productId);
    setError("");
    const response = await fetch(`/api/admin/products/${productId}/${path}`, {
      method: "POST",
    });
    const payload = (await response.json()) as { error?: string };
    setPendingId("");
    if (!response.ok) {
      setError(payload.error ?? "Could not update verification status.");
      return;
    }
    router.refresh();
  }

  async function loadAudit(productId: string) {
    const response = await fetch(`/api/admin/products/${productId}/shipping-audit`);
    const payload = (await response.json()) as
      | Array<{
          id: string;
          action: string;
          note: string | null;
          importSource?: string | null;
          importBatchId?: string | null;
          createdAt: string;
        }>
      | { error?: string };
    if (!response.ok || !Array.isArray(payload)) {
      setError(("error" in payload && payload.error) || "Could not load audit history.");
      return;
    }
    setAudit((current) => ({ ...current, [productId]: payload }));
  }

  return (
    <div className="flex flex-col gap-4">
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
      {products.map((product) => (
        <form
          key={product.id}
          className="rounded-xl border border-outline-variant bg-surface-lowest p-4"
          onSubmit={(event) => {
            event.preventDefault();
            void save(product, event.currentTarget);
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="font-title text-title-md text-on-surface">{product.name}</h2>
              <p className="font-mono text-mono-sm text-on-surface-variant">{product.sku}</p>
            </div>
            <div className="text-right">
              <p className="font-mono text-mono-sm uppercase text-on-surface">
                {product.measurementStatus}
              </p>
              <p className="font-body text-label-sm text-on-surface-variant">
                {product.physical ? "Physical product" : "Non-physical"}
              </p>
            </div>
          </div>
          <div className="mt-3 grid gap-3 sm:grid-cols-3 lg:grid-cols-6">
            <label className="block">
              <span className="label">Weight (g)</span>
              <input
                className="field"
                name="weightGrams"
                type="number"
                min={1}
                defaultValue={product.weightGrams || ""}
                required
              />
            </label>
            <label className="block">
              <span className="label">Length (cm)</span>
              <input
                className="field"
                name="lengthCm"
                type="number"
                min={0.5}
                step="0.1"
                defaultValue={product.lengthCm || ""}
                required
              />
            </label>
            <label className="block">
              <span className="label">Breadth (cm)</span>
              <input
                className="field"
                name="breadthCm"
                type="number"
                min={0.5}
                step="0.1"
                defaultValue={product.breadthCm || ""}
                required
              />
            </label>
            <label className="block">
              <span className="label">Height (cm)</span>
              <input
                className="field"
                name="heightCm"
                type="number"
                min={0.5}
                step="0.1"
                defaultValue={product.heightCm || ""}
                required
              />
            </label>
            <label className="block">
              <span className="label">HSN</span>
              <input className="field" name="hsn" defaultValue={product.hsn} required />
            </label>
            <label className="block">
              <span className="label">GST %</span>
              <select className="field" name="gstPercent" defaultValue={product.gstPercent}>
                {GST_SLABS.map((slab) => (
                  <option key={slab} value={slab}>
                    {slab}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <p className="mt-3 font-body text-label-sm text-on-surface-variant">
            Last updated {formatDate(product.measurementsUpdatedAt)}
            {product.measurementsUpdatedBy ? ` by ${product.measurementsUpdatedBy}` : ""}
            {product.measurementsVerifiedAt
              ? ` · Verified ${formatDate(product.measurementsVerifiedAt)}${
                  product.measurementsVerifiedBy ? ` by ${product.measurementsVerifiedBy}` : ""
                }`
              : ""}
          </p>
          {product.issues.length ? (
            <p className="mt-2 font-body text-body-md text-error">{product.issues.join(" ")}</p>
          ) : null}
          <div className="mt-3 flex flex-wrap gap-2">
            <button className="btn" disabled={pendingId === product.id}>
              {pendingId === product.id ? "Saving…" : "Save measurements"}
            </button>
            <button
              type="button"
              className="btn"
              disabled={pendingId === product.id}
              onClick={() => void act(product.id, "verify-measurements")}
            >
              Mark verified
            </button>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm"
              disabled={pendingId === product.id}
              onClick={() => void act(product.id, "review-measurements")}
            >
              Needs review
            </button>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm"
              onClick={() => void loadAudit(product.id)}
            >
              Audit history
            </button>
          </div>
          {audit[product.id]?.length ? (
            <ul className="mt-3 space-y-1 font-body text-label-sm text-on-surface-variant">
              {audit[product.id].map((row) => (
                <li key={row.id}>
                  {formatDate(row.createdAt)} · {row.action}
                  {row.importSource ? ` · ${row.importSource}` : ""}
                  {row.note ? ` · ${row.note}` : ""}
                </li>
              ))}
            </ul>
          ) : null}
        </form>
      ))}
    </div>
  );
}
