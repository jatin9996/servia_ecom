"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Courier = {
  courierId: number;
  courierName: string;
  freight: number;
  etaDays: string;
};

export function ShipmentActions({
  shipmentId,
  orderId,
  status,
  awb,
  labelUrl,
  invoiceUrl,
  manifestUrl,
  simulated = true,
  failed = false,
}: {
  shipmentId?: string;
  orderId: string;
  status?: string;
  awb?: string | null;
  labelUrl?: string | null;
  invoiceUrl?: string | null;
  manifestUrl?: string | null;
  simulated?: boolean;
  failed?: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState("");
  const [couriers, setCouriers] = useState<Courier[]>([]);
  const [weightKg, setWeightKg] = useState("");
  const [lengthCm, setLengthCm] = useState("");
  const [breadthCm, setBreadthCm] = useState("");
  const [heightCm, setHeightCm] = useState("");
  const [pickupDate, setPickupDate] = useState("");
  const [ewayBillNumber, setEwayBillNumber] = useState("");
  const closed = status === "DELIVERED" || status === "CANCELLED" || status === "RTO_DELIVERED";
  const cancellationPending = status === "CANCELLATION_REQUESTED";

  function override() {
    return {
      ...(weightKg ? { weightKg: Number(weightKg) } : {}),
      ...(lengthCm ? { lengthCm: Number(lengthCm) } : {}),
      ...(breadthCm ? { breadthCm: Number(breadthCm) } : {}),
      ...(heightCm ? { heightCm: Number(heightCm) } : {}),
    };
  }

  async function call(path: string, body?: unknown) {
    setPending(path);
    setError("");
    const response = await fetch(`/api/admin/shipping/${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body ?? {}),
    });
    const data = (await response.json()) as { error?: string };
    setPending("");
    if (!response.ok) {
      setError(data.error ?? "Request failed.");
      return null;
    }
    router.refresh();
    return data;
  }

  async function loadCouriers() {
    setPending("couriers");
    setError("");
    const response = await fetch(`/api/admin/shipping/orders/${orderId}/couriers`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(override()),
    });
    const data = (await response.json()) as { error?: string; couriers?: Courier[] };
    setPending("");
    if (!response.ok) {
      setError(data.error ?? "Could not load couriers.");
      return;
    }
    setCouriers(data.couriers ?? []);
  }

  return (
    <div className="space-y-3">
      {!awb && !closed ? (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <input className="field" placeholder="Weight kg" value={weightKg} onChange={(event) => setWeightKg(event.target.value)} />
          <input className="field" placeholder="Length cm" value={lengthCm} onChange={(event) => setLengthCm(event.target.value)} />
          <input className="field" placeholder="Breadth cm" value={breadthCm} onChange={(event) => setBreadthCm(event.target.value)} />
          <input className="field" placeholder="Height cm" value={heightCm} onChange={(event) => setHeightCm(event.target.value)} />
        </div>
      ) : null}
      <div className="flex flex-wrap gap-2">
        <button className="btn-line" disabled={Boolean(pending) || closed} onClick={() => void call(`orders/${orderId}/sync`, override())}>
          {pending.includes("/sync") ? "Syncing…" : simulated ? "Prepare internal shipment" : "Sync with Shiprocket"}
        </button>
        {failed && shipmentId ? (
          <button className="btn-line" disabled={Boolean(pending)} onClick={() => void call(`shipments/${shipmentId}/retry`)}>
            Retry failed operation
          </button>
        ) : null}
        <button className="btn-line" disabled={Boolean(pending) || closed} onClick={() => void loadCouriers()}>
          {pending === "couriers" ? "Checking…" : "Check courier availability"}
        </button>
        {shipmentId && awb ? (
          <>
            <button className="btn-line" disabled={Boolean(pending) || closed || cancellationPending} onClick={() => void call(`shipments/${shipmentId}/label`)}>
              Generate label
            </button>
            <button className="btn-line" disabled={Boolean(pending) || closed} onClick={() => void call(`shipments/${shipmentId}/invoice`)}>
              {invoiceUrl ? "Refresh shipping invoice" : "Generate shipping invoice"}
            </button>
            <button className="btn-line" disabled={Boolean(pending) || closed || cancellationPending} onClick={() => void call(`shipments/${shipmentId}/pickup`, { ...(pickupDate ? { pickupDate } : {}), ...(ewayBillNumber ? { ewayBillNumber } : {}) })}>
              Schedule pickup
            </button>
            <button className="btn-line" disabled={Boolean(pending) || closed || cancellationPending} onClick={() => void call(`shipments/${shipmentId}/manifest`)}>
              Generate manifest
            </button>
            <button className="btn-line" disabled={Boolean(pending)} onClick={() => void call(`shipments/${shipmentId}/track`)}>
              Track shipment
            </button>
            <button className="btn-line" disabled={Boolean(pending) || closed} onClick={() => void call(`shipments/${shipmentId}/cancel`)}>
              {cancellationPending ? "Check cancellation" : "Cancel shipment"}
            </button>
            {simulated ? (
              <button className="btn-line" disabled={Boolean(pending) || closed} onClick={() => void call(`shipments/${shipmentId}/advance`)}>
                Advance tracking step
              </button>
            ) : null}
          </>
        ) : null}
        {status === "DELIVERED" ? (
          <a className="btn-line inline-flex items-center" href="/admin/returns">
            Initiate return
          </a>
        ) : null}
      </div>
      {shipmentId && awb && !closed ? (
        <div className="grid max-w-md gap-2">
          <input
            className="field"
            type="date"
            value={pickupDate}
            onChange={(event) => setPickupDate(event.target.value)}
          />
          <input
            className="field"
            inputMode="numeric"
            placeholder="E-way bill number if required"
            value={ewayBillNumber}
            onChange={(event) => setEwayBillNumber(event.target.value)}
          />
        </div>
      ) : null}
      {cancellationPending ? (
        <p className="font-label text-label-sm text-on-surface-variant">
          Cancellation is requested. The shipment stays open until Shiprocket confirms it.
        </p>
      ) : null}
      {couriers.length > 0 && shipmentId && !awb ? (
        <div className="overflow-x-auto rounded-lg border border-outline-variant">
          <table className="min-w-full text-left font-body text-body-md">
            <thead className="bg-surface-low font-label text-label-sm text-on-surface-variant">
              <tr>
                <th className="px-3 py-2">Courier</th>
                <th className="px-3 py-2">Cost</th>
                <th className="px-3 py-2">ETA</th>
                <th className="px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {couriers.map((courier) => (
                <tr key={courier.courierId} className="border-t border-outline-variant">
                  <td className="px-3 py-2">{courier.courierName}</td>
                  <td className="px-3 py-2">₹{courier.freight}</td>
                  <td className="px-3 py-2">{courier.etaDays || "—"} days</td>
                  <td className="px-3 py-2">
                    <button
                      className="btn"
                      disabled={Boolean(pending)}
                      onClick={() =>
                        void call(`shipments/${shipmentId}/awb`, {
                          courierId: courier.courierId,
                          courierName: courier.courierName,
                        })
                      }
                    >
                      Select courier
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
      <div className="flex flex-wrap gap-3 font-label text-label-sm">
        {labelUrl ? (
          <>
            <a className="text-primary underline" href={labelUrl} target="_blank" rel="noreferrer">
              Download label
            </a>
            <a className="text-primary underline" href={labelUrl} target="_blank" rel="noreferrer">
              Print label
            </a>
          </>
        ) : null}
        {invoiceUrl ? (
          <a className="text-primary underline" href={invoiceUrl} target="_blank" rel="noreferrer">
            Download shipping invoice
          </a>
        ) : null}
        {manifestUrl ? (
          <a className="text-primary underline" href={manifestUrl} target="_blank" rel="noreferrer">
            Download manifest
          </a>
        ) : null}
      </div>
      {simulated ? (
        <p className="font-label text-label-sm text-on-surface-variant">
          Preview fulfilment record — courier, AWB, labels, invoices, and tracking are internal only and not commercial carrier bookings.
        </p>
      ) : null}
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}
