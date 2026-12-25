import Link from "next/link";
import { ShippingNav } from "@/components/admin/shipping-nav";
import { shippingDashboard } from "@/server/data";

const cards = [
  ["total", "Total shipments"],
  ["pending", "Pending shipments"],
  ["awbGenerated", "AWB generated"],
  ["awbPending", "AWB pending"],
  ["pickupPending", "Pickup pending"],
  ["inTransit", "In transit"],
  ["delivered", "Delivered"],
  ["cancelled", "Cancelled"],
  ["failed", "Failed shipments"],
  ["failedOps", "Failed operations"],
  ["returns", "Return shipments"],
  ["rto", "RTO shipments"],
  ["ndr", "NDR"],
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
            ? "Shiprocket live mode is active. Sync orders after payment, then approve courier, AWB, label, and pickup."
            : "Simulated fulfilment is active. Results are local test data and are not live Shiprocket bookings."}
        </p>
        {stats && !stats.pickupReady ? (
          <p className="mt-2 font-body text-body-md text-error">
            {stats.live
              ? "Save a registered Shiprocket pickup nickname, matching PIN, real warehouse address, and phone before live shipment processing."
              : "Pickup settings still use placeholders. Simulated shipments can continue, but live Shiprocket processing stays blocked until a real warehouse is saved."}
          </p>
        ) : null}
        {stats?.simulated ? (
          <p className="mt-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-label text-label-sm text-on-surface-variant">
            Mode: simulated. Live Shiprocket calls stay off until SHIPPING_MODE=shiprocket is set explicitly.
          </p>
        ) : null}
      </div>
      <ShippingNav />
      <Link href="/admin/shipping/account" className="font-label text-label-sm text-primary underline">
        Shiprocket Account Verification
      </Link>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([key, label]) => (
          <div key={key} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
            <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
            <p className="mt-2 font-headline text-headline-md text-on-surface">
              {stats ? stats[key] : "—"}
            </p>
          </div>
        ))}
      </div>
      <Link href="/admin/shipping/failed" className="font-label text-label-sm text-primary underline">
        Review failed shipments and retries
      </Link>
    </div>
  );
}
