import Link from "next/link";
import { listShipments } from "@/server/data";
import { ShipmentActions } from "@/components/admin/shipment-actions";

export async function ShipmentList({
  title,
  description,
  view,
  q,
  status,
  courier,
  from,
  to,
  page,
}: {
  title: string;
  description: string;
  view?: string;
  q?: string;
  status?: string;
  courier?: string;
  from?: string;
  to?: string;
  page?: string;
}) {
  const shipments = await listShipments({ view, q, status, courier, from, to, page });
  const currentPage = Number(page || "1");
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>
      </div>
      <form className="grid gap-2 md:grid-cols-6">
        {view ? <input type="hidden" name="view" value={view} /> : null}
        <input className="field md:col-span-2" name="q" defaultValue={q} placeholder="Search order number or AWB" />
        <input className="field" name="status" defaultValue={status} placeholder="Status" />
        <input className="field" name="courier" defaultValue={courier} placeholder="Courier" />
        <input className="field" type="date" name="from" defaultValue={from} />
        <input className="field" type="date" name="to" defaultValue={to} />
        <button className="btn-line w-fit">Search</button>
      </form>
      {shipments.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No shipments in this view.
        </p>
      ) : null}
      <div className="space-y-3">
        {shipments.map((shipment) => (
          <article
            key={shipment.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-title text-title-md text-on-surface">
                  <Link href={`/admin/shipping/shipments/${shipment.id}`} className="text-primary underline">
                    {shipment.awb ?? "AWB pending"}
                  </Link>
                </p>
                <p className="mt-1 font-body text-body-md text-on-surface-variant">
                  {shipment.order ? (
                    <Link href={`/admin/orders/${shipment.orderId}`} className="text-primary underline">
                      {shipment.order.orderNumber}
                    </Link>
                  ) : (
                    shipment.orderId
                  )}
                  {" · "}
                  {shipment.courierName ?? "Courier pending"} · {shipment.status}
                  {shipment.syncStatus ? ` · ${shipment.syncStatus}` : ""}
                  {shipment.simulated || shipment.provider === "SHIPROCKET_SIM" ? " · Simulated" : ""}
                </p>
                {shipment.lastError || shipment.syncError ? (
                  <p className="mt-1 font-label text-label-sm text-error">
                    {shipment.lastError || shipment.syncError}
                  </p>
                ) : null}
              </div>
            </div>
            <div className="mt-3">
              <ShipmentActions
                shipmentId={shipment.id}
                orderId={shipment.orderId}
                status={shipment.status}
                awb={shipment.awb}
                labelUrl={shipment.labelUrl}
                invoiceUrl={shipment.invoiceUrl}
                manifestUrl={shipment.manifestUrl}
                simulated={Boolean(shipment.simulated || shipment.provider === "SHIPROCKET_SIM")}
                failed={Boolean(shipment.lastFailedOperation || shipment.syncStatus === "FAILED")}
              />
            </div>
          </article>
        ))}
      </div>
      <div className="flex gap-2">
        {currentPage > 1 ? (
          <Link className="btn-line" href={`?page=${currentPage - 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
            Previous
          </Link>
        ) : null}
        {shipments.length === 20 ? (
          <Link className="btn-line" href={`?page=${currentPage + 1}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>
            Next
          </Link>
        ) : null}
      </div>
    </div>
  );
}
