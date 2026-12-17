import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { store } from "@/lib/store";
import { readSession } from "@/lib/auth";
import { inr } from "@/lib/pricing";
import { toCard } from "@/lib/dto";
import { LogoutButton } from "@/components/auth/logout-button";
import { SavedFormulas } from "@/components/account/saved-formulas";

export const metadata: Metadata = { title: "Account" };

export default async function AccountPage() {
  const session = await readSession();
  if (!session) redirect("/login?next=/account");
  const found = store.users.find((item) => item.id === session.sub);
  if (!found) redirect("/login");
  const user = {
    ...found,
    orders: store.orders
      .filter((order) => order.userId === found.id)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
      .slice(0, 8),
  };

  const activeProducts = store.products
    .filter((product) => product.active)
    .map(toCard);

  return (
    <div className="page py-12">
      <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-line bg-ivory p-6 sm:p-8">
        <div>
          <p className="eyebrow">My account</p>
          <h1 className="mt-2 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
            {user.name}
          </h1>
          <p className="mt-1.5 text-sm text-stone">{user.email}</p>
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

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line bg-paper p-5">
          <p className="eyebrow text-clay">Seravia Points</p>
          <p className="mt-2 font-serif text-4xl text-ink">{user.points}</p>
          <p className="mt-1.5 text-xs text-stone">
            1 point = ₹1, up to 30% of an order. You earn 5% back on every purchase.
          </p>
        </div>
        <div className="rounded-xl border border-line bg-paper p-5">
          <p className="eyebrow">Orders placed</p>
          <p className="mt-2 font-serif text-4xl text-ink">{user.orders.length}</p>
          <p className="mt-1.5 text-xs text-stone">Track status and receipts below.</p>
        </div>
        <div className="rounded-xl border border-line bg-paper p-5">
          <p className="eyebrow">Default address</p>
          <p className="mt-2 text-sm leading-relaxed text-ink/85">
            {user.addresses[0]
              ? `${user.addresses[0].line1}, ${user.addresses[0].city} ${user.addresses[0].pincode}`
              : "Add an address at checkout — it will be saved here for next time."}
          </p>
        </div>
      </div>

      <SavedFormulas products={activeProducts} />

      <section className="mt-12">
        <h2 className="font-serif text-3xl text-ink">Recent orders</h2>
        <div className="mt-4 space-y-3">
          {user.orders.length === 0 ? (
            <div className="rounded-xl border border-line bg-ivory p-6 text-sm text-stone">
              No orders yet. <Link href="/shop" className="font-medium text-clay underline">Shop formulas →</Link>
            </div>
          ) : null}
          {user.orders.map((order) => (
            <Link
              key={order.id}
              href={`/order/${order.orderNumber}`}
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-paper p-4 text-sm transition hover:border-clay hover:bg-ivory"
            >
              <div>
                <p className="font-semibold text-ink">{order.orderNumber}</p>
                <p className="mt-0.5 text-stone">
                  {order.items.map((item) => item.name).join(", ")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-semibold text-ink">{inr(order.total)}</p>
                <span className="mt-1 inline-block rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-sage">
                  {order.status}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
