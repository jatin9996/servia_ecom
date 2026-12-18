"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { LogoutButton } from "@/components/auth/logout-button";

const links = [
  { href: "/admin", label: "Dashboard", icon: "dashboard" },
  { href: "/admin/products", label: "Products", icon: "science" },
  { href: "/admin/orders", label: "Orders", icon: "receipt_long" },
  { href: "/admin/customers", label: "Customers", icon: "group" },
  { href: "/admin/coupons", label: "Coupons", icon: "confirmation_number" },
  { href: "/admin/reviews", label: "Reviews", icon: "rate_review" },
  { href: "/admin/inquiries", label: "Inbox", icon: "inbox" },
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

        <div className="mt-auto hidden border-t border-outline-variant px-2 pt-gutter-md lg:block">
          <p className="font-label text-label-sm uppercase tracking-[0.08em] text-on-surface-variant">
            Signed in
          </p>
          <p className="mt-1 font-title text-title-md text-on-surface">{name}</p>
          <div className="mt-3">
            <LogoutButton />
          </div>
          <Link
            href="/"
            className="mt-4 inline-flex items-center gap-1 font-label text-label-sm text-primary underline underline-offset-4"
          >
            <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
              storefront
            </span>
            View storefront
          </Link>
        </div>
      </aside>
      <div className="flex-1 px-gutter-md py-gutter-xl lg:px-page-margin">{children}</div>
    </div>
  );
}
