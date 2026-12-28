import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readSession } from "@/lib/auth";
import { listProducts, meProfile, myOrders } from "@/server/data";
import { inr } from "@/lib/pricing";
import { toCard } from "@/lib/dto";
import { LogoutButton } from "@/components/auth/logout-button";
import { SavedFormulas } from "@/components/account/saved-formulas";
import { AddressBook } from "@/components/account/address-book";
import { CustomerOrderActions } from "@/components/account/order-actions";
import { PhoneVerify } from "@/components/account/phone-verify";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await readSession();
  if (!session) redirect("/login?next=/account");
  const profile = await meProfile();
  if (!profile) redirect("/login");
  const [orders, products] = await Promise.all([myOrders(), listProducts()]);
  const user = {
    ...profile.user,
    addresses: profile.addresses,
    orders: orders.slice(0, 20),
  };

  const activeProducts = products.map(toCard);
  const defaultAddress =
    user.addresses.find((address) => address.isDefault) ?? user.addresses[0];

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <div className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-low p-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between sm:p-gutter-xl">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CUSTOMER DASHBOARD</span>
          <h1 className="mt-2 font-headline text-headline-lg-mobile tracking-tight text-on-surface lg:text-headline-lg">
            Welcome back, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1.5 font-body text-body-md text-on-surface-variant">{user.email}</p>
        </div>
        <div className="flex flex-wrap gap-3">
          {user.role === "ADMIN" ? (
            <Link href="/admin" className="btn-line">
              Admin desk
            </Link>
          ) : null}
          <LogoutButton />
        </div>
      </div>

      <div className="grid gap-gutter-md sm:grid-cols-3">
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <p className="font-mono text-mono-sm text-secondary">Seravia Points</p>
          <p className="mt-2 font-headline text-headline-md tabular-nums text-on-surface">
            {user.points}
          </p>
          <p className="mt-1.5 font-label text-label-sm text-on-surface-variant">
            1 point = ₹1, up to 30% of an order. You earn 5% back on every purchase.
          </p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <p className="font-mono text-mono-sm text-on-surface-variant">Orders placed</p>
          <p className="mt-2 font-headline text-headline-md tabular-nums text-on-surface">
            {user.orders.length}
          </p>
          <p className="mt-1.5 font-label text-label-sm text-on-surface-variant">
            Track status and receipts below.
          </p>
        </div>
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <p className="font-mono text-mono-sm text-on-surface-variant">Default address</p>
          <p className="mt-2 font-body text-body-md leading-relaxed text-on-surface/85">
            {defaultAddress
              ? `${defaultAddress.line1}, ${defaultAddress.city} ${defaultAddress.pincode}`
              : "Add an address below and it will be offered at checkout."}
          </p>
        </div>
      </div>

      <SavedFormulas products={activeProducts} />

      <PhoneVerify
        phone={user.phone ?? null}
        phoneVerified={Boolean(user.phoneVerified)}
      />

      <AddressBook initial={user.addresses} />

      <section>
        <h2 className="font-headline text-headline-md text-on-surface">Recent orders</h2>
        <div className="mt-4 space-y-3">
          {user.orders.length === 0 ? (
            <div className="rounded-xl border border-outline-variant bg-surface-low p-6 font-body text-body-md text-on-surface-variant">
              No orders yet.{" "}
              <Link href="/shop" className="font-medium text-primary underline">
                Shop formulas →
              </Link>
            </div>
          ) : null}
          {user.orders.map((order) => (
            <div
              key={order.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4"
            >
              <Link href={`/order/${order.orderNumber}`} className="min-w-0 flex-1">
                <p className="font-title text-title-md text-on-surface">{order.orderNumber}</p>
                <p className="mt-0.5 font-body text-body-md text-on-surface-variant">
                  {order.items.map((item) => item.name).join(", ")}
                </p>
                <p className="mt-1 font-mono text-mono-md tabular-nums text-on-surface">
                  {inr(order.total)}{" "}
                  <span className="ml-2 rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary">
                    {order.paymentStatus === "PENDING" ? "Payment pending" : order.status}
                  </span>
                </p>
              </Link>
              <CustomerOrderActions
                orderId={order.id}
                orderNumber={order.orderNumber}
                status={order.status}
                paymentStatus={order.paymentStatus}
                email={order.email}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
