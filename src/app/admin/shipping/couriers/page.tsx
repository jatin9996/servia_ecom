import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList
        title="Courier management"
        description="Open a pending shipment, compare courier rates, then select a partner before AWB assignment."
        view="pending"
      />
    </div>
  );
}
