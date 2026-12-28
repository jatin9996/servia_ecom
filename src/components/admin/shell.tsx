"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { LogoutButton } from "@/components/auth/logout-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/products", label: "Products", icon: "science" },
  { href: "/admin/bundles", label: "Bundles", icon: "inventory_2" },
  { href: "/admin/orders", label: "Orders", icon: "receipt_long" },
  { href: "/admin/invoices", label: "Invoices", icon: "request_quote" },
  { href: "/admin/shipping", label: "Shipping & Logistics", icon: "local_shipping" },
  { href: "/admin/gokwik", label: "GoKwik RTO", icon: "policy" },
  { href: "/admin/returns", label: "Returns", icon: "assignment_return" },
  { href: "/admin/notifications", label: "Notifications", icon: "notifications" },
  { href: "/admin/customers", label: "Customers", icon: "group" },
  { href: "/admin/offers", label: "Offers", icon: "campaign" },
  { href: "/admin/coupons", label: "Coupons", icon: "confirmation_number" },
  { href: "/admin/reviews", label: "Reviews", icon: "rate_review" },
  { href: "/admin/inquiries", label: "Inbox", icon: "inbox" },
  { href: "/admin/content", label: "Website Content", icon: "article" },
  { href: "/admin/settings", label: "Store Settings", icon: "settings" },
] as const;

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div className="flex min-h-screen flex-col bg-surface lg:flex-row">
      <aside className="flex w-full shrink-0 flex-col gap-gutter-lg border-b border-outline-variant bg-surface-lowest p-gutter-md lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-2">
          <Logo compact />
          <span className="rounded border border-outline-variant bg-surface-low px-2 py-0.5 font-mono text-mono-sm text-secondary">
            ADMIN
          </span>
        </div>

        <nav
          aria-label="Admin Navigation"
          className="flex gap-1 overflow-x-auto lg:flex-col lg:overflow-visible"
        >
          {links.map((link) => {
            const active =
              ready &&
              (link.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(link.href));
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex shrink-0 items-center gap-gutter-sm rounded-lg px-3 py-2.5 transition-colors duration-state-change ${
                  active
                    ? "bg-primary text-primary-on"
                    : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
                }`}
              >
                <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                  {link.icon}
                </span>
                <span className="font-label text-label-lg whitespace-nowrap">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-outline-variant px-2 pt-gutter-md lg:mt-auto lg:block">
          <div className="min-w-0">
            <p className="font-label text-label-sm uppercase tracking-[0.08em] text-on-surface-variant">
              Signed in
            </p>
            <p className="mt-1 truncate font-title text-title-md text-on-surface">{name}</p>
          </div>
          <div className="flex shrink-0 items-center gap-3 lg:mt-3 lg:block">
            <LogoutButton />
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-label text-label-sm text-primary underline underline-offset-4 lg:mt-4"
            >
              <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
                storefront
              </span>
              <span className="hidden sm:inline">View storefront</span>
              <span className="sm:hidden">Store</span>
            </Link>
          </div>
        </div>
      </aside>
      <div className="min-w-0 flex-1 overflow-x-auto px-4 py-gutter-lg sm:px-gutter-md lg:overflow-visible lg:px-page-margin lg:py-gutter-xl">
        {children}
      </div>
    </div>
  );
}
