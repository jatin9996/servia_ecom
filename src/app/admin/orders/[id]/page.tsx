import { notFound } from "next/navigation";
import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";
import { OrderStatus } from "@/components/admin/order-status";

type Address = {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = store.orders.find((item) => item.id === id);
  if (!order) notFound();
  const address = order.address as Address;

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <Link href="/admin/orders" className="text-xs font-medium text-clay hover:underline">
          ← Back to orders
        </Link>
        <h1 className="mt-2 font-serif text-4xl text-ink">{order.orderNumber}</h1>
        <p className="mt-1 text-sm text-stone">
          {order.email} · {order.paymentMethod} · {order.paymentStatus}
        </p>
        {order.razorpayPaymentId ? (
          <p className="mt-0.5 text-xs text-stone">Payment ID: {order.razorpayPaymentId}</p>
        ) : null}
      </div>

      <div className="rounded-xl border border-line bg-paper p-5">
        <OrderStatus id={order.id} status={order.status} />
      </div>

      <div className="rounded-xl border border-line bg-paper p-5">
        <h2 className="font-serif text-2xl text-ink">Items & breakdown</h2>
        <div className="mt-4 divide-y divide-line border-y border-line">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between py-3 text-sm">
              <span>{item.name} × {item.qty}</span>
              <span className="font-medium">{inr(item.price * item.qty)}</span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5 text-sm">
          <div className="flex justify-between text-stone"><span>Discount {order.couponCode ?? ""}</span><span>{inr(order.discount)}</span></div>
          <div className="flex justify-between text-stone"><span>Points</span><span>{inr(order.pointsUsed)}</span></div>
          <div className="flex justify-between text-stone"><span>Shipping</span><span>{inr(order.shipping)}</span></div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink"><span>Total</span><span>{inr(order.total)}</span></div>
        </div>
      </div>

      <div className="rounded-xl border border-line bg-paper p-5 text-sm leading-relaxed">
        <p className="eyebrow">Delivery address</p>
        <p className="mt-2 font-medium text-ink">{address.fullName} · {address.phone}</p>
        <p className="text-ink/80">{address.line1}{address.line2 ? `, ${address.line2}` : ""}</p>
        <p className="text-ink/80">{address.city}, {address.state} {address.pincode}</p>
        {order.note ? <p className="mt-2 text-stone">Note: {order.note}</p> : null}
      </div>
    </div>
  );
}
