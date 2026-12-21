import Link from "next/link";
import { listShipments } from "@/server/data";
import { ShipmentActions } from "@/components/admin/shipment-actions";

export async function ShipmentList({
  title,
  description,
  view,
  q,
}: {
  title: string;
  description: string;
  view?: string;
  q?: string;
}) {
  const shipments = await listShipments({ view, q });
  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">{title}</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">{description}</p>
      </div>
      <form className="flex flex-wrap gap-2">
        {view ? <input type="hidden" name="view" value={view} /> : null}
        <input
          className="field max-w-sm"
          name="q"
          defaultValue={q}
          placeholder="Search AWB, courier, or order"
        />
        <button className="btn-line">Search</button>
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
                  {shipment.awb ?? "AWB pending"}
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
                </p>
                {shipment.syncError ? (
                  <p className="mt-1 font-label text-label-sm text-error">{shipment.syncError}</p>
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
              />
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
