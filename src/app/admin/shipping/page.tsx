import Link from "next/link";
import { ShippingNav } from "@/components/admin/shipping-nav";
import { StatusBadge } from "@/components/ui/status-badge";
import { shippingDashboard } from "@/server/data";

const PRIMARY_CARDS = [
  { key: "total", label: "Total shipments", href: "/admin/shipping/shipments" },
  { key: "pending", label: "Pending dispatch", href: "/admin/shipping/pending" },
  { key: "inTransit", label: "In transit", href: "/admin/shipping/tracking" },
  { key: "delivered", label: "Delivered", href: "/admin/shipping/shipments" },
] as const;

const SECONDARY_CARDS = [
  { key: "awbPending", label: "AWB pending", href: "/admin/shipping/awb" },
  { key: "awbGenerated", label: "AWB assigned", href: "/admin/shipping/awb" },
  { key: "pickupPending", label: "Pickup pending", href: "/admin/shipping/pickups" },
  { key: "ndr", label: "NDR open", href: "/admin/shipping/ndr" },
  { key: "rto", label: "RTO", href: "/admin/shipping/rto" },
  { key: "returns", label: "Return shipments", href: "/admin/shipping/returns" },
  { key: "failed", label: "Failed shipments", href: "/admin/shipping/failed" },
  { key: "failedOps", label: "Failed operations", href: "/admin/shipping/failed" },
  { key: "cancelled", label: "Cancelled", href: "/admin/shipping/shipments" },
] as const;

export default async function AdminShippingDashboardPage() {
  const stats = await shippingDashboard();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <span className="font-mono text-mono-sm text-secondary">SHIPPING &amp; LOGISTICS</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Shipping operations
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-on-surface-variant">
            {stats?.live
              ? "Manage order fulfilment, courier bookings, pickups, labels, and shipment tracking."
              : "Review fulfilment queues, verify warehouse details, and manage internal order dispatches."}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge
            status={stats?.live ? "ACTIVE" : "PREVIEW"}
            label={stats?.live ? "Carrier booking active" : "Bookings unavailable"}
          />
          <StatusBadge
            status={stats?.pickupReady ? "VERIFIED" : "ACTION REQUIRED"}
            label={stats?.pickupReady ? "Warehouse ready" : "Warehouse setup required"}
          />
        </div>
      </div>

      {stats && !stats.pickupReady ? (
        <div className="flex flex-col gap-2 rounded-xl border border-secondary/40 bg-secondary/10 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-title text-title-md text-on-surface">
              Warehouse configuration requires attention
            </p>
            <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
              Confirm your registered pickup nickname, PIN code, warehouse address, and contact details before booking carrier pickups.
            </p>
          </div>
          <Link href="/admin/shipping/settings" className="btn-line shrink-0">
            Manage Shipping Settings
          </Link>
        </div>
      ) : null}

      <ShippingNav />

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {PRIMARY_CARDS.map((card) => (
          <Link
            key={card.key}
            href={card.href}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-4 transition-colors duration-state-change hover:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <p className="font-label text-label-sm text-on-surface-variant">{card.label}</p>
            <p className="mt-2 font-headline text-headline-md tabular-nums text-on-surface">
              {stats ? stats[card.key] : "—"}
            </p>
          </Link>
        ))}
      </section>

      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
          <h2 className="font-title text-title-md text-on-surface">Queue breakdown</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/shipping/account" className="btn-line text-xs">
              Shipping Account
            </Link>
            <Link href="/admin/shipping/failed" className="btn-line text-xs">
              Review failed operations
            </Link>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {SECONDARY_CARDS.map((card) => (
            <Link
              key={card.key}
              href={card.href}
              className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-low/50 px-3.5 py-3 transition-colors duration-state-change hover:border-primary"
            >
              <span className="font-label text-label-sm text-on-surface-variant">
                {card.label}
              </span>
              <span className="font-mono text-mono-md font-medium tabular-nums text-on-surface">
                {stats ? stats[card.key] : "—"}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
