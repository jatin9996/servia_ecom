import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";
import { razorpayConfigured } from "@/server/checkout";
import { PayBalance } from "@/components/checkout/pay-balance";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Order" };

type Address = {
  fullName?: string;
  phone?: string;
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  pincode?: string;
};

const timeline = [
  { key: "CONFIRMED", label: "Confirmed" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "DELIVERED", label: "Delivered" },
] as const;

export default async function OrderPage({ params }: { params: Promise<{ orderNumber: string }> }) {
  const { orderNumber } = await params;
  const order = store.orders.find((item) => item.orderNumber === orderNumber);
  if (!order) notFound();
  const address = order.address as Address;

  const cancelled = order.status === "CANCELLED";
  const currentStep = timeline.findIndex((step) => step.key === order.status);

  return (
    <div className="page max-w-3xl py-12">
      <div className="rounded-2xl border border-line bg-ivory p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory">
            {order.paymentStatus === "PENDING"
              ? "Payment pending"
              : cancelled
                ? "Order cancelled"
                : "Order confirmed"}
          </span>
          <span className="text-xs text-stone">
            {order.paymentMethod} · {order.paymentStatus}
          </span>
        </div>

        <h1 className="mt-4 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
          {order.orderNumber}
        </h1>

        {order.paymentStatus === "PENDING" ? (
          <PayBalance
            orderNumber={order.orderNumber}
            total={order.total}
            mode={razorpayConfigured() ? "razorpay" : "demo"}
          />
        ) : cancelled ? (
          <p className="mt-4 text-sm text-clay">
            This order has been cancelled. Any prepaid amount or Seravia Points are restored automatically.
          </p>
        ) : (
          <p className="mt-4 text-sm leading-relaxed text-ink/80">
            Dispatch within 24 working hours. Delivery in 3–6 days to{" "}
            <strong>{address.city}</strong>. A copy of this page is your receipt.
          </p>
        )}

        {/* Order tracking stepper */}
        {!cancelled ? (
          <div className="mt-8 grid grid-cols-4 gap-2 border-t border-line pt-6">
            {timeline.map((step, index) => {
              const reached = currentStep >= index;
              return (
                <div key={step.key} className="space-y-2">
                  <div
                    className={`h-1.5 rounded-full ${
                      reached ? "bg-clay" : "bg-line"
                    }`}
                  />
                  <p
                    className={`text-[11px] uppercase tracking-[0.12em] ${
                      reached ? "font-semibold text-ink" : "text-stone"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        ) : null}
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-xl border border-line bg-paper p-5">
          <h2 className="font-serif text-2xl text-ink">Items & summary</h2>
          <div className="mt-4 divide-y divide-line border-y border-line">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between py-3 text-sm">
                <span>
                  {item.name} <span className="text-stone">× {item.qty}</span>
                </span>
                <span className="font-medium">{inr(item.price * item.qty)}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-stone">Discount</span>
              <span>{order.discount ? `−${inr(order.discount)}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone">Points redeemed</span>
              <span>{order.pointsUsed ? `−${inr(order.pointsUsed)}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-stone">Shipping</span>
              <span>{order.shipping ? inr(order.shipping) : "Free"}</span>
            </div>
            <div className="flex justify-between border-t border-line pt-2 text-base font-semibold text-ink">
              <span>Total</span>
              <span>{inr(order.total)}</span>
            </div>
            {order.pointsEarned > 0 ? (
              <p className="pt-1 text-xs font-medium text-sage">
                +{order.pointsEarned} Seravia Points earned on this order
              </p>
            ) : null}
          </div>
        </div>

        <div className="h-fit rounded-xl border border-line bg-ivory p-5 text-sm leading-relaxed">
          <p className="eyebrow">Shipping address</p>
          <p className="mt-3 font-medium text-ink">{address.fullName}</p>
          <p className="text-ink/80">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ""}
          </p>
          <p className="text-ink/80">
            {address.city}, {address.state} {address.pincode}
          </p>
          <p className="mt-2 text-stone">{address.phone}</p>
          <p className="text-stone">{order.email}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn">Continue shopping</Link>
        <Link href="/account" className="btn-line">View my account</Link>
      </div>
    </div>
  );
}
