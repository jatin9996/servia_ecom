import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList title="Manifest management" description="Generate and print manifests after pickup is scheduled." view="manifests" />
    </div>
  );
}
