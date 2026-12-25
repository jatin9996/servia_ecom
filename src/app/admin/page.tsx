import Link from "next/link";
import { inr } from "@/lib/pricing";
import { adminDashboard, shippingDashboard } from "@/server/data";

export default async function AdminHome() {
  const dash = await adminDashboard();
  const shipping = await shippingDashboard();
  const summary = dash.ok ? dash.data : null;
  const orders = summary?.recentOrders ?? [];
  const low = summary?.lowStockProducts ?? [];
  const inquiries = summary?.recentInquiries ?? [];
  const days = summary?.revenueByDay ?? [];
  const max = Math.max(...days.map((day) => day.total), 1);

  const kpis = [
    { label: "Revenue", value: inr(summary?.kpis.revenue ?? 0), icon: "payments" },
    { label: "Open orders", value: String(summary?.kpis.openOrders ?? 0), icon: "receipt_long" },
    { label: "Customers", value: String(summary?.kpis.customers ?? 0), icon: "group" },
    { label: "Low stock", value: String(summary?.kpis.lowStock ?? 0), icon: "inventory_2" },
  ] as const;

  return (
    <div className="flex flex-col gap-gutter-xl">
      <header className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-center">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface">Operations Overview</h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Live desk metrics from paid &amp; COD orders.
          </p>
          {shipping && (!shipping.pickupReady || shipping.failedOps > 0) ? (
            <p className="mt-2 font-body text-body-md text-error">
              {!shipping.pickupReady
                ? "Pickup settings still contain placeholders or missing warehouse details. "
                : ""}
              {shipping.failedOps > 0
                ? `${shipping.failedOps} failed shipping operation${shipping.failedOps === 1 ? "" : "s"} ${shipping.failedOps === 1 ? "needs" : "need"} review.`
                : "Shipping is blocked until a real pickup address is saved."}{" "}
              <Link href="/admin/shipping/failed" className="underline">
                Open failed shipments
              </Link>
            </p>
          ) : null}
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
