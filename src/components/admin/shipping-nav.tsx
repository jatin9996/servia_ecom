"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const GROUPS = [
  {
    label: "Overview",
    links: [
      { href: "/admin/shipping", label: "Dashboard" },
      { href: "/admin/shipping/readiness", label: "Readiness" },
      { href: "/admin/shipping/couriers", label: "Couriers" },
    ],
  },
  {
    label: "Fulfilment",
    links: [
      { href: "/admin/shipping/shipments", label: "All shipments" },
      { href: "/admin/shipping/pending", label: "Pending" },
      { href: "/admin/shipping/awb", label: "AWB" },
      { href: "/admin/shipping/labels", label: "Labels" },
      { href: "/admin/shipping/invoices", label: "Invoices" },
      { href: "/admin/shipping/pickups", label: "Pickups" },
      { href: "/admin/shipping/manifests", label: "Manifests" },
    ],
  },
  {
    label: "Tracking & Exceptions",
    links: [
      { href: "/admin/shipping/tracking", label: "Tracking" },
      { href: "/admin/shipping/returns", label: "Returns" },
      { href: "/admin/shipping/ndr", label: "NDR" },
      { href: "/admin/shipping/rto", label: "RTO" },
      { href: "/admin/shipping/failed", label: "Failed" },
    ],
  },
  {
    label: "Account & Setup",
    links: [
      { href: "/admin/shipping/account", label: "Shipping account" },
      { href: "/admin/shipping/settings", label: "Settings" },
    ],
  },
] as const;

export function ShippingNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Shipping sections"
      className="flex flex-col gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:p-4"
    >
      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-4">
        {GROUPS.map((group) => (
          <div key={group.label} className="flex min-w-0 flex-col gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
              {group.label}
            </span>
            <div className="flex flex-wrap gap-1.5">
              {group.links.map((link) => {
                const active =
                  link.href === "/admin/shipping"
                    ? pathname === link.href
                    : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                      active
                        ? "border-primary bg-primary text-primary-on"
                        : "border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary hover:text-primary"
                    }`}
                  >
                    {link.label}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}
