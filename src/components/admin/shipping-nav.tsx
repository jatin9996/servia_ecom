"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin/shipping", label: "Dashboard" },
  { href: "/admin/shipping/readiness", label: "Readiness" },
  { href: "/admin/shipping/shipments", label: "All shipments" },
  { href: "/admin/shipping/pending", label: "Pending" },
  { href: "/admin/shipping/awb", label: "AWB" },
  { href: "/admin/shipping/labels", label: "Labels" },
  { href: "/admin/shipping/invoices", label: "Invoices" },
  { href: "/admin/shipping/pickups", label: "Pickups" },
  { href: "/admin/shipping/manifests", label: "Manifests" },
  { href: "/admin/shipping/tracking", label: "Tracking" },
  { href: "/admin/shipping/returns", label: "Returns" },
  { href: "/admin/shipping/ndr", label: "NDR" },
  { href: "/admin/shipping/rto", label: "RTO" },
  { href: "/admin/shipping/failed", label: "Failed" },
  { href: "/admin/shipping/couriers", label: "Couriers" },
  { href: "/admin/shipping/account", label: "Account" },
  { href: "/admin/shipping/settings", label: "Settings" },
] as const;

export function ShippingNav() {
  const pathname = usePathname();
  return (
    <nav className="flex gap-2 overflow-x-auto pb-1" aria-label="Shipping">
      {links.map((link) => {
        const active =
          link.href === "/admin/shipping"
            ? pathname === link.href
            : pathname.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={`shrink-0 rounded-full border px-3 py-1.5 font-label text-label-sm ${
              active
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant text-on-surface-variant hover:border-primary"
            }`}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
