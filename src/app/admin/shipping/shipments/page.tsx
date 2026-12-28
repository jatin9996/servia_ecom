import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentList } from "@/components/admin/shipment-list";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    courier?: string;
    from?: string;
    to?: string;
    page?: string;
  }>;
}) {
  const query = await searchParams;
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <ShipmentList
        title="All shipments"
        description="Every fulfilment record, including returns. Simulated shipments are labelled."
        q={query.q}
        status={query.status}
        courier={query.courier}
        from={query.from}
        to={query.to}
        page={query.page}
      />
    </div>
  );
}
