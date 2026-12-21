import { ShippingNav } from "@/components/admin/shipping-nav";
import { NdrActions } from "@/components/admin/ndr-actions";
import { listNdr } from "@/server/data";

export default async function Page() {
  const rows = await listNdr();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">NDR management</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Failed deliveries stay here until you request a reattempt or initiate RTO.
        </p>
      </div>
      {rows.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No NDR shipments.
        </p>
      ) : null}
      <div className="space-y-3">
        {rows.map((row) => (
          <article key={row.id} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
            <p className="font-title text-title-md text-on-surface">{row.awb}</p>
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              {row.shipment?.order?.orderNumber ?? "Order"} · {row.reason ?? "Reason pending"} · {row.status}
            </p>
            <NdrActions id={row.id} />
          </article>
        ))}
      </div>
    </div>
  );
}
