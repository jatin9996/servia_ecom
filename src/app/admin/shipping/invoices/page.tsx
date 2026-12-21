import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default function Page() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList title="Invoice management" description="Store invoices stay on the order. Shipping invoices are generated here." view="invoices" />
    </div>
  );
}
