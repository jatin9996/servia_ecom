"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/site/logo";
import { LogoutButton } from "@/components/auth/logout-button";

const links = [
  ["/admin", "Desk"],
  ["/admin/orders", "Orders"],
  ["/admin/products", "Formulas"],
  ["/admin/customers", "Customers"],
  ["/admin/coupons", "Codes"],
  ["/admin/reviews", "Reviews"],
  ["/admin/inquiries", "Inbox"],
];

export function AdminShell({ name, children }: { name: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  return (
    <div className="min-h-screen bg-ivory lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="flex flex-col justify-between border-b border-line bg-paper lg:min-h-screen lg:border-b-0 lg:border-r">
        <div>
          <div className="border-b border-line px-5 py-5">
            <Logo />
            <p className="mt-2.5 text-[11px] font-medium uppercase tracking-[0.16em] text-stone">
              Formulation desk
            </p>
          </div>
          <nav className="flex gap-1.5 overflow-auto px-3 py-3 lg:block lg:space-y-1 lg:px-3 lg:py-4">
            {links.map(([href, label]) => {
              const active =
                ready &&
                (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));
              return (
                <Link
                  key={href}
                  href={href}
                  className={`block whitespace-nowrap rounded-lg px-3.5 py-2.5 text-sm font-medium transition ${
                    active
                      ? "bg-sage text-ivory shadow-sm"
                      : "text-ink/80 hover:bg-sand hover:text-ink"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden border-t border-line px-5 py-5 lg:block">
          <p className="text-xs uppercase tracking-[0.14em] text-stone">Signed in</p>
          <p className="mt-1 text-sm font-medium text-ink">{name}</p>
          <div className="mt-3">
            <LogoutButton />
          </div>
          <Link href="/" className="mt-4 block text-xs font-medium text-clay underline underline-offset-4">
            ← View storefront
          </Link>
        </div>
      </aside>
      <div className="px-5 py-8 lg:px-10">{children}</div>
    </div>
  );
}
