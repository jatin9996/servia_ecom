import Link from "next/link";
import { listShipments } from "@/server/data";
import { AdvanceShipment } from "@/components/admin/shipping-actions";

export default async function AdminShippingPage() {
  const shipments = await listShipments();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">DISPATCH</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Shipping</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Simulated courier shipments. Create one from an order, then advance it through delivery.
        </p>
      </div>
      {shipments.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No shipments yet.
        </p>
      ) : null}
      <div className="space-y-3">
        {shipments.map((shipment) => (
          <article
            key={shipment.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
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
                {shipment.courierName ?? "Courier"} · {shipment.status}
              </p>
              {shipment.order?.email ? (
                <p className="font-label text-label-sm text-on-surface-variant">{shipment.order.email}</p>
              ) : null}
            </div>
            <AdvanceShipment id={shipment.id} status={shipment.status} />
          </article>
        ))}
      </div>
    </div>
  );
}
