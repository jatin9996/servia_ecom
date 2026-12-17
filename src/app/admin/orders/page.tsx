import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";

const statusStyle: Record<string, string> = {
  DELIVERED: "bg-sage text-ivory",
  SHIPPED: "bg-clay text-ivory",
  PACKED: "bg-sand text-ink",
  CONFIRMED: "bg-sand text-sage",
  PENDING: "bg-ivory text-stone border border-line",
  CANCELLED: "bg-paper text-clay border border-clay/30",
};

export default async function AdminOrders() {
  const orders = [...store.orders].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return (
    <div>
      <p className="eyebrow">Fulfilment</p>
      <h1 className="mt-1.5 font-serif text-4xl text-ink">Orders</h1>
      <div className="mt-6 overflow-auto rounded-xl border border-line bg-paper">
        <table className="w-full min-w-[760px] text-left text-sm">
          <thead className="bg-sand text-[11px] uppercase tracking-[0.14em] text-stone">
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
              <tr key={order.id} className="border-t border-line transition hover:bg-ivory">
                <td className="px-4 py-3.5">
                  <Link href={`/admin/orders/${order.id}`} className="font-medium text-clay underline underline-offset-4">
                    {order.orderNumber}
                  </Link>
                  <span className="mt-0.5 block text-xs text-stone">{order.createdAt.toLocaleDateString("en-IN")}</span>
                </td>
                <td className="px-4 py-3.5 text-ink/85">{order.email}</td>
                <td className="px-4 py-3.5">
                  <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${statusStyle[order.status] ?? "bg-sand text-ink"}`}>
                    {order.status}
                  </span>
                </td>
                <td className="px-4 py-3.5 text-stone">{order.paymentMethod} · {order.paymentStatus}</td>
                <td className="px-4 py-3.5 font-medium text-ink">{inr(order.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
