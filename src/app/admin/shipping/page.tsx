import { ShippingNav } from "@/components/admin/shipping-nav";
import { shippingDashboard } from "@/server/data";

const cards = [
  ["total", "Total shipments"],
  ["pending", "Pending shipments"],
  ["awbPending", "AWB pending"],
  ["pickupPending", "Pickup pending"],
  ["inTransit", "In transit"],
  ["delivered", "Delivered"],
  ["failed", "Failed deliveries"],
  ["ndr", "NDR"],
  ["rto", "RTO"],
  ["returns", "Returns"],
] as const;

export default async function AdminShippingDashboardPage() {
  const stats = await shippingDashboard();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">SHIPPING & LOGISTICS</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Shipping dashboard</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {stats?.live
            ? "Shiprocket is connected. Sync orders after payment, then approve courier, AWB, label, and pickup."
            : "Simulated fulfilment is active until Shiprocket API credentials are configured."}
        </p>
      </div>
      <ShippingNav />
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map(([key, label]) => (
          <div key={key} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
            <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
            <p className="mt-2 font-headline text-headline-md text-on-surface">
              {stats ? stats[key] : "—"}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
