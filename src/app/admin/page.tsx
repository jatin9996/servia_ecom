import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";

export default async function AdminHome() {
  const orders = [...store.orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const products = [...store.products].sort((a, b) => a.stock - b.stock);
  const inquiries = [...store.inquiries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()).slice(0, 4);
  const customers = store.users.filter((user) => user.role === "CUSTOMER").length;

  const live = orders.filter((order) => order.status !== "CANCELLED" && ["PAID", "COD"].includes(order.paymentStatus));
  const revenue = live.reduce((sum, order) => sum + order.total, 0);
  const low = products.filter((product) => product.stock < 12);

  const days = Array.from({ length: 7 }).map((_, index) => {
    const day = new Date();
    day.setHours(0, 0, 0, 0);
    day.setDate(day.getDate() - (6 - index));
    const next = new Date(day);
    next.setDate(day.getDate() + 1);
    const total = live
      .filter((order) => order.createdAt >= day && order.createdAt < next)
      .reduce((sum, order) => sum + order.total, 0);
    return { label: day.toLocaleDateString("en-IN", { weekday: "short" }), total };
  });
  const max = Math.max(...days.map((day) => day.total), 1);

  return (
    <div className="space-y-8">
      <div>
        <p className="eyebrow">Overview</p>
        <h1 className="mt-1.5 font-serif text-4xl text-ink">The desk</h1>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Revenue", inr(revenue)],
          ["Open orders", String(orders.filter((order) => !["DELIVERED", "CANCELLED"].includes(order.status)).length)],
          ["Customers", String(customers)],
          ["Low stock", String(low.length)],
        ].map(([label, value]) => (
          <div key={label} className="rounded-xl border border-line bg-paper p-5">
            <p className="eyebrow">{label}</p>
            <p className="mt-2 font-serif text-3xl text-ink">{value}</p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-line bg-paper p-6">
        <div className="flex items-center justify-between">
          <p className="eyebrow">Seven-day revenue</p>
          <span className="text-xs text-stone">Paid & COD orders</span>
        </div>
        <div className="mt-5 flex h-40 items-end gap-3">
          {days.map((day) => (
            <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full overflow-hidden rounded-t-md bg-sand"
                style={{ height: `${Math.max(10, (day.total / max) * 116)}px` }}
                title={`${day.label}: ${inr(day.total)}`}
              >
                <div className="h-full bg-sage" style={{ opacity: day.total ? 1 : 0.25 }} />
              </div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-stone">{day.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-line bg-paper p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl text-ink">Recent orders</h2>
            <Link href="/admin/orders" className="text-xs font-medium text-clay underline underline-offset-4">
              View all →
            </Link>
          </div>
          <div className="mt-4 divide-y divide-line border-t border-line">
            {orders.slice(0, 6).map((order) => (
              <Link
                key={order.id}
                href={`/admin/orders/${order.id}`}
                className="flex items-center justify-between py-3 text-sm transition hover:bg-ivory"
              >
                <span>
                  <span className="block font-medium text-ink">{order.orderNumber}</span>
                  <span className="mt-0.5 inline-block rounded-full bg-sand px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider text-sage">
                    {order.status}
                  </span>
                </span>
                <span className="font-medium text-ink">{inr(order.total)}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="rounded-xl border border-line bg-paper p-6">
          <h2 className="font-serif text-2xl text-ink">Needs attention</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {low.map((product) => (
              <li key={product.id} className="flex items-center justify-between rounded-lg border border-line bg-ivory px-3.5 py-2.5">
                <Link href={`/admin/products/${product.id}`} className="font-medium text-ink underline">
                  {product.name}
                </Link>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-clay">
                  {product.stock} left
                </span>
              </li>
            ))}
            {inquiries.map((inquiry) => (
              <li key={inquiry.id} className="rounded-lg border border-line bg-ivory p-3.5">
                <span className="text-[10px] font-medium uppercase tracking-[0.14em] text-clay">
                  {inquiry.topic}
                </span>
                <p className="mt-1 text-ink/85">
                  <strong className="font-medium text-ink">{inquiry.name}</strong> — {inquiry.message.slice(0, 90)}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
