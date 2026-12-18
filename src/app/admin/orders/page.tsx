import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";

const statusStyle: Record<string, string> = {
  DELIVERED: "bg-success text-white",
  SHIPPED: "bg-primary text-primary-on",
  PACKED: "bg-surface-container text-on-surface",
  CONFIRMED: "bg-surface-low text-primary",
  PENDING: "bg-surface-lowest text-on-surface-variant border border-outline-variant",
  CANCELLED: "bg-error/10 text-error border border-error/30",
};

export default async function AdminOrders() {
  const orders = [...store.orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  const razorpayCount = orders.filter((order) => order.paymentMethod === "ONLINE").length;
  const codCount = orders.filter((order) => order.paymentMethod === "COD").length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <header className="flex flex-col justify-between gap-gutter-md sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-mono-sm text-secondary">FULFILMENT</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Orders, Payments &amp; Shiprocket
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            {orders.length} orders · {razorpayCount} Razorpay · {codCount} COD
          </p>
        </div>
      </header>

      <div className="flex flex-wrap gap-gutter-sm">
        {[
          { label: `All (${orders.length})`, href: "/admin/orders", active: true },
          { label: `Razorpay (${razorpayCount})`, href: "/admin/orders", active: false },
          { label: `COD (${codCount})`, href: "/admin/orders", active: false },
        ].map((chip) => (
          <span
            key={chip.label}
            className={`rounded-full border px-gutter-md py-2 font-label text-label-lg ${
              chip.active
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant bg-surface-lowest text-on-surface"
            }`}
          >
            {chip.label}
          </span>
        ))}
      </div>

      <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3.5 font-medium">Order</th>
              <th className="px-4 py-3.5 font-medium">Customer</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
              <th className="px-4 py-3.5 font-medium">Payment</th>
              <th className="px-4 py-3.5 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => (
              <tr
                key={order.id}
                className="border-t border-outline-variant transition-colors duration-state-change hover:bg-surface-low"
              >
                <td className="px-4 py-3.5">
                  <Link
                    href={`/admin/orders/${order.id}`}
                    className="font-title text-title-md text-primary underline underline-offset-4"
                  >
                    {order.orderNumber}
                  </Link>
                  <span className="mt-0.5 block font-mono text-mono-sm text-on-surface-variant">
                    {order.createdAt.toLocaleDateString("en-IN")}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-body text-body-md text-on-surface/85">
                  {order.email}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      statusStyle[order.status] ?? "bg-surface-container text-on-surface"
                    }`}
                  >
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-label text-label-sm text-on-surface-variant">
                  {order.paymentMethod} · {order.paymentStatus}
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums text-on-surface">
                  {inr(order.total)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
