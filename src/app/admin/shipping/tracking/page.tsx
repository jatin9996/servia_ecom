import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList title="Shipment tracking" description="Refresh live tracking and review the latest status." />
    </div>
  );
}
