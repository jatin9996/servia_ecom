import { ShippingNav } from "@/components/admin/shipping-nav";
import { RtoActions } from "@/components/admin/rto-actions";
import { listRto } from "@/server/data";
import { ShipmentList } from "@/components/admin/shipment-list";

export default async function Page() {
  const rows = await listRto();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">RTO management</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Mark returned parcels as received after they arrive back at the warehouse.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No RTO records yet.
        </p>
      ) : (
        <div className="space-y-3">
          {rows.map((row) => (
            <article key={row.id} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
              <p className="font-title text-title-md text-on-surface">
                {row.shipment?.order?.orderNumber ?? "Order"} · {row.shipment?.awb ?? "AWB pending"}
              </p>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                {row.status} · {row.reason ?? "Return to origin"}
              </p>
              {row.status !== "RECEIVED" ? <RtoActions id={row.id} /> : null}
            </article>
          ))}
        </div>
      )}
      <ShipmentList title="RTO shipments" description="Shipments currently returning to origin." view="rto" />
    </div>
  );
}
