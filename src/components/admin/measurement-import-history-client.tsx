"use client";

import { useState } from "react";
import type {
  MeasurementImportBatchDetail,
  MeasurementImportBatchRow,
} from "@/server/data";

function formatDate(value: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-IN");
}

function formatDims(snap: Record<string, unknown> | null) {
  if (!snap) return "—";
  const w = snap.weightGrams ?? "—";
  const l = snap.lengthCm ?? "—";
  const b = snap.breadthCm ?? "—";
  const h = snap.heightCm ?? "—";
  const hsn = snap.hsn ?? "—";
  const gst = snap.gstPercent ?? "—";
  const status = snap.measurementStatus ?? "";
  return `${w}g · ${l}×${b}×${h}cm · HSN ${hsn} · GST ${gst}%${status ? ` (${status})` : ""}`;
}

export function MeasurementImportHistoryClient({
  batches,
}: {
  batches: MeasurementImportBatchRow[];
}) {
  const [selected, setSelected] = useState<MeasurementImportBatchDetail | null>(null);
  const [loadingId, setLoadingId] = useState("");
  const [error, setError] = useState("");

  async function inspect(batchId: string) {
    setLoadingId(batchId);
    setError("");
    try {
      const response = await fetch(`/api/admin/products/measurement-imports/${batchId}`);
      const payload = (await response.json().catch(() => null)) as
        | MeasurementImportBatchDetail
        | { error?: string }
        | null;
      if (!response.ok || !payload || !("rows" in payload)) {
        setError(
          (payload && "error" in payload && payload.error) ||
            "Could not load import batch details.",
        );
        return;
      }
      setSelected(payload);
    } catch {
      setError("Network error while loading batch details.");
    } finally {
      setLoadingId("");
    }
  }

  return (
    <div className="flex flex-col gap-5">
      {error ? (
        <div className="rounded-lg border border-error/40 bg-error/5 p-3 font-body text-body-md text-error">
          {error}
        </div>
      ) : null}

      <section className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[960px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3 font-medium">Batch ID</th>
              <th className="px-4 py-3 font-medium">Import date</th>
              <th className="px-4 py-3 font-medium">Imported by</th>
              <th className="px-4 py-3 font-medium">Source / Mode</th>
              <th className="px-4 py-3 font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Valid</th>
              <th className="px-4 py-3 font-medium">Invalid</th>
              <th className="px-4 py-3 font-medium">Updated</th>
              <th className="px-4 py-3 font-medium">Failed</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Action</th>
            </tr>
          </thead>
          <tbody>
            {batches.length === 0 ? (
              <tr>
                <td
                  colSpan={11}
                  className="px-4 py-8 text-center font-body text-body-md text-on-surface-variant"
                >
                  No measurement import batches recorded yet.
                </td>
              </tr>
            ) : (
              batches.map((batch) => (
                <tr
                  key={batch.id}
                  className={`border-t border-outline-variant ${
                    selected?.id === batch.id ? "bg-surface-low" : ""
                  }`}
                >
                  <td className="px-4 py-3 font-mono text-mono-sm text-on-surface">
                    {batch.batchCode}
                    <span className="block text-label-sm text-on-surface-variant">
                      {batch.fileName}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-variant">
                    {formatDate(batch.createdAt)}
                  </td>
                  <td className="px-4 py-3 font-body text-label-sm text-on-surface">
                    {batch.importedBy || "Admin"}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-variant">
                    {batch.source}
                    <span className="block text-label-sm">{batch.mode}</span>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">{batch.totalRows}</td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary">
                    {batch.validRows}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-error">
                    {batch.invalidRows}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-primary">
                    {batch.updatedProducts}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm text-error">
                    {batch.failedProducts}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm font-semibold">
                    <span
                      className={
                        batch.status === "COMPLETED"
                          ? "text-primary"
                          : batch.status === "REJECTED"
                            ? "text-error"
                            : "text-secondary"
                      }
                    >
                      {batch.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      className="rounded-full border border-outline-variant px-3 py-1 font-label text-label-sm text-on-surface hover:border-primary"
                      disabled={loadingId === batch.id}
                      onClick={() => void inspect(batch.id)}
                    >
                      {loadingId === batch.id ? "Loading…" : "Inspect"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>

      {selected ? (
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <span className="font-mono text-mono-sm text-secondary">BATCH DETAIL</span>
              <h2 className="mt-1 font-title text-title-md text-on-surface">
                {selected.batchCode} ({selected.status})
              </h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                {selected.note || `File: ${selected.fileName}`}
              </p>
            </div>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-3 py-1 font-label text-label-sm"
              onClick={() => setSelected(null)}
            >
              Close
            </button>
          </div>

          <div className="mt-4 overflow-auto rounded-lg border border-outline-variant">
            <table className="w-full min-w-[860px] text-left">
              <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
                <tr>
                  <th className="px-3 py-2 font-medium">Row</th>
                  <th className="px-3 py-2 font-medium">SKU</th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="px-3 py-2 font-medium">Previous</th>
                  <th className="px-3 py-2 font-medium">New</th>
                  <th className="px-3 py-2 font-medium">Notes / Errors</th>
                </tr>
              </thead>
              <tbody>
                {selected.rows.map((row) => (
                  <tr key={row.id} className="border-t border-outline-variant align-top">
                    <td className="px-3 py-2 font-mono text-mono-sm">{row.rowNumber}</td>
                    <td className="px-3 py-2 font-mono text-mono-sm">{row.sku || "—"}</td>
                    <td className="px-3 py-2 font-mono text-mono-sm font-semibold">
                      <span
                        className={
                          row.status === "UPDATED"
                            ? "text-primary"
                            : row.status === "INVALID" || row.status === "FAILED"
                              ? "text-error"
                              : "text-on-surface-variant"
                        }
                      >
                        {row.status}
                      </span>
                    </td>
                    <td className="px-3 py-2 font-mono text-label-sm text-on-surface-variant">
                      {formatDims(row.before)}
                    </td>
                    <td className="px-3 py-2 font-mono text-label-sm text-on-surface">
                      {formatDims(row.after)}
                    </td>
                    <td className="px-3 py-2 font-body text-label-sm">
                      {Array.isArray(row.errors) && row.errors.length > 0 ? (
                        <ul className="list-disc pl-4 text-error">
                          {row.errors.map((err, idx) => (
                            <li key={idx}>{err}</li>
                          ))}
                        </ul>
                      ) : (
                        <span className="text-on-surface-variant">{row.notes || "—"}</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
