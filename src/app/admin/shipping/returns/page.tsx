import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList title="Returns management" description="Reverse shipments created after a return is approved. Refunds stay on the returns desk." view="returns" />
    </div>
  );
}
