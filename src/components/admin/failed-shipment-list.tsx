"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { ShipmentRow } from "@/server/data";

export function FailedShipmentList({ rows }: { rows: ShipmentRow[] }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");

  async function retry(id: string) {
    setPending(id);
    setError("");
    const response = await fetch(`/api/admin/shipping/shipments/${id}/retry`, {
      method: "POST",
    });
    const data = (await response.json()) as { error?: string };
    setPending("");
    if (!response.ok) {
      setError(data.error ?? "Retry failed.");
      return;
    }
    router.refresh();
  }

  if (rows.length === 0) {
    return (
      <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
        No failed shipping operations.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
      {rows.map((row) => (
        <article key={row.id} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-title text-title-md text-on-surface">
            {row.order?.orderNumber ?? row.orderId} · {row.awb ?? "AWB pending"}
          </p>
          <dl className="mt-2 grid gap-1 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
            <div>Failed operation: {row.lastFailedOperation ?? "SYNC"}</div>
            <div>Error: {row.lastError || row.syncError || "Unknown error"}</div>
            <div>Failed at: {row.lastFailedAt ? new Date(row.lastFailedAt).toLocaleString("en-IN") : "—"}</div>
            <div>Retry count: {row.retryCount ?? 0}</div>
            <div>Last retry: {row.lastRetryAt ? new Date(row.lastRetryAt).toLocaleString("en-IN") : "—"}</div>
            <div>Next retry: {row.nextRetryAt ? new Date(row.nextRetryAt).toLocaleString("en-IN") : "—"}</div>
            <div>Sync status: {row.syncStatus ?? "—"}</div>
            <div>Retry status: {row.operations?.[0]?.retryStatus ?? "PENDING"}</div>
          </dl>
          <button className="btn mt-3" disabled={pending === row.id} onClick={() => void retry(row.id)}>
            {pending === row.id ? "Retrying…" : "Retry failed operation"}
          </button>
        </article>
      ))}
    </div>
  );
}
