import { ShippingNav } from "@/components/admin/shipping-nav";
import { FailedShipmentList } from "@/components/admin/failed-shipment-list";
import { listFailedShipments } from "@/server/data";

export default async function Page() {
  const rows = await listFailedShipments();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">Failed shipments</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Failed sync, AWB, label, invoice, pickup, and manifest operations stay here until an admin retries them.
        </p>
      </div>
      <FailedShipmentList rows={rows} />
    </div>
  );
}
