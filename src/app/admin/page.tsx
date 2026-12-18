import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";

export default async function AdminHome() {
  const orders = [...store.orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const products = [...store.products].sort((a, b) => a.stock - b.stock);
  const inquiries = [...store.inquiries]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 4);
  const customers = store.users.filter((user) => user.role === "CUSTOMER").length;

  const live = orders.filter(
    (order) => order.status !== "CANCELLED" && ["PAID", "COD"].includes(order.paymentStatus)
  );
  const revenue = live.reduce((sum, order) => sum + order.total, 0);
  const low = products.filter((product) => product.stock < 12);
  const openOrders = orders.filter(
    (order) => !["DELIVERED", "CANCELLED"].includes(order.status)
  ).length;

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

  const kpis = [
    { label: "Revenue", value: inr(revenue), icon: "payments" },
    { label: "Open orders", value: String(openOrders), icon: "receipt_long" },
    { label: "Customers", value: String(customers), icon: "group" },
    { label: "Low stock", value: String(low.length), icon: "inventory_2" },
  ] as const;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Operations Overview</h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Live desk metrics from paid &amp; COD orders.
          </p>
        </div>
        <Link href="/admin/products/new" className="btn">
          <span className="material-symbols-outlined text-title-md" aria-hidden="true">
            add
          </span>
          New formulation
        </Link>
      </header>

      <div className="grid gap-gutter-md sm:grid-cols-2 xl:grid-cols-4">
        {kpis.map((kpi) => (
          <div
            key={kpi.label}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
          >
            <div className="flex items-center justify-between">
              <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
                {kpi.label}
              </p>
              <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
                {kpi.icon}
              </span>
            </div>
            <p className="mt-2 font-headline text-headline-md tabular-nums text-on-surface">
              {kpi.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <div className="flex items-center justify-between">
          <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
            Seven-day revenue
          </p>
          <span className="font-label text-label-sm text-on-surface-variant">
            Paid &amp; COD orders
          </span>
        </div>
        <div className="mt-5 flex h-40 items-end gap-3">
          {days.map((day) => (
            <div key={day.label} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full overflow-hidden rounded-t-md bg-surface-container"
                style={{ height: `${Math.max(10, (day.total / max) * 116)}px` }}
                title={`${day.label}: ${inr(day.total)}`}
              >
                <div
                  className="h-full bg-primary"
                  style={{ opacity: day.total ? 1 : 0.25 }}
                />
              </div>
              <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                {day.label}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid gap-gutter-lg xl:grid-cols-12">
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg xl:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="font-title text-title-lg text-on-surface">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="font-label text-label-sm text-primary underline underline-offset-4"
            >
              View all →
            </Link>
          </div>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[520px] text-left">
              <thead>
                <tr className="border-b border-outline-variant font-mono text-mono-sm uppercase text-on-surface-variant">
                  <th className="pb-2 pr-3 font-medium">Order</th>
                  <th className="pb-2 pr-3 font-medium">Status</th>
                  <th className="pb-2 pr-3 font-medium">Payment</th>
                  <th className="pb-2 text-right font-medium">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant">
                {orders.slice(0, 8).map((order) => (
                  <tr key={order.id} className="font-body text-body-md">
                    <td className="py-3 pr-3">
                      <Link
                        href={`/admin/orders/${order.id}`}
                        className="font-title text-title-md text-on-surface hover:text-primary"
                      >
                        {order.orderNumber}
                      </Link>
                    </td>
                    <td className="py-3 pr-3">
                      <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-primary">
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3 pr-3 font-label text-label-sm text-on-surface-variant">
                      {order.paymentStatus}
                    </td>
                    <td className="py-3 text-right font-mono text-mono-md tabular-nums text-on-surface">
                      {inr(order.total)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg xl:col-span-4">
          <h2 className="font-title text-title-lg text-on-surface">Low inventory</h2>
          <ul className="mt-4 space-y-3">
            {low.length === 0 ? (
              <li className="font-body text-body-md text-on-surface-variant">
                All formulations are above the low-stock threshold.
              </li>
            ) : (
              low.map((product) => (
                <li
                  key={product.id}
                  className="flex items-center justify-between rounded-lg border border-outline-variant bg-surface-low px-3.5 py-2.5"
                >
                  <Link
                    href={`/admin/products/${product.id}`}
                    className="font-title text-title-md text-on-surface hover:text-primary"
                  >
                    {product.name}
                  </Link>
                  <span className="rounded-full bg-surface-lowest px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                    {product.stock} left
                  </span>
                </li>
              ))
            )}
            {inquiries.map((inquiry) => (
              <li
                key={inquiry.id}
                className="rounded-lg border border-outline-variant bg-surface-low p-3.5"
              >
                <span className="font-mono text-mono-sm text-secondary">{inquiry.topic}</span>
                <p className="mt-1 font-body text-body-md text-on-surface/85">
                  <strong className="font-title text-on-surface">{inquiry.name}</strong> —{" "}
                  {inquiry.message.slice(0, 90)}
                </p>
              </li>
            ))}
          </ul>
          <Link
            href="/admin/inquiries"
            className="mt-4 inline-block font-label text-label-sm text-primary underline underline-offset-4"
          >
            Open inbox →
          </Link>
        </section>
      </div>
    </div>
  );
}
