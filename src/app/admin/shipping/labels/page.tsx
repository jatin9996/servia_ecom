import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList title="Shipping labels" description="Generate, download, and print labels." view="labels" />
    </div>
  );
}
