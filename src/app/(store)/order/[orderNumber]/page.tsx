import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { inr } from "@/lib/pricing";
import { getInvoice, getOrderByNumber, getPaymentsMode } from "@/server/data";
import { readSession } from "@/lib/auth";
import { PayBalance } from "@/components/checkout/pay-balance";
import { CustomerOrderActions } from "@/components/account/order-actions";
import {
  customerOrderTimelineStatus,
  customerRtoMessage,
} from "@/lib/order-rto-display";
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

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ orderNumber: string }>;
  searchParams: Promise<{ email?: string; token?: string }>;
}) {
  const { orderNumber } = await params;
  const { email, token } = await searchParams;
  const access = { email, token };
  const [order, invoice, session, payments] = await Promise.all([
    getOrderByNumber(orderNumber, access),
    getInvoice(orderNumber, access),
    readSession(),
    getPaymentsMode(),
  ]);
  if (!order) notFound();
  const address = order.address as Address;
  const shipment = order.shipments?.find((item) => item.status !== "CANCELLED") ?? order.shipments?.[0];
  const allowManage = Boolean(
    session && order.userId && (session.sub === order.userId || session.role === "ADMIN"),
  );

  const cancelled = order.status === "CANCELLED";
  const rtoMessage = customerRtoMessage(order.status, shipment?.status);
  const currentStep = timeline.findIndex(
    (step) => step.key === customerOrderTimelineStatus(order.status, shipment?.status),
  );

  return (
    <div className="page max-w-3xl py-gutter-xl">
      <div className="rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-primary px-3 py-1 font-mono text-[11px] uppercase tracking-[0.14em] text-primary-on">
            {order.paymentStatus === "PENDING"
              ? "Payment pending"
              : cancelled
                ? "Order cancelled"
                : "Order placed successfully"}
          </span>
          <span className="font-label text-label-sm text-on-surface-variant">
            {order.paymentMethod} · {order.paymentStatus}
          </span>
        </div>

        <h1 className="mt-4 font-headline text-headline-lg-mobile tracking-tight text-on-surface lg:text-headline-lg">
          {order.orderNumber}
        </h1>
        {token ? (
          <p className="mt-2 font-label text-label-sm text-on-surface-variant">
            Access code {token}. Keep this link to reopen the order without signing in.
          </p>
        ) : null}
        {!cancelled && order.paymentStatus !== "PENDING" ? (
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            Thank you for choosing Seravia Lifesciences.
          </p>
        ) : null}

        {order.paymentStatus === "PENDING" ? (
          <PayBalance
            orderNumber={order.orderNumber}
            total={order.total}
            email={email}
            token={token}
            contact={address.phone}
            expiresAt={order.paymentExpiresAt}
            mode={payments.razorpay ? "razorpay" : "demo"}
          />
        ) : cancelled ? (
          <p className="mt-4 font-body text-body-md text-error">
            This order has been cancelled. Any prepaid amount or Seravia Points are restored
            automatically.
          </p>
        ) : (
          <p className="mt-4 font-body text-body-md leading-relaxed text-on-surface/80">
            Dispatch within 24 working hours. Delivery in 3–6 days to{" "}
            <strong>{address.city}</strong>. A copy of this page is your receipt.
          </p>
        )}

        {!cancelled && order.paymentStatus !== "PENDING" ? (
          <div className="mt-8 grid grid-cols-2 gap-3 border-t border-outline-variant pt-6 sm:grid-cols-4 sm:gap-2">
            {timeline.map((step, index) => {
              const reached = currentStep >= index;
              return (
                <div key={step.key} className="min-w-0 space-y-2">
                  <div
                    className={`h-1.5 rounded-full ${
                      reached ? "bg-primary" : "bg-outline-variant"
                    }`}
                  />
                  <p
                    className={`font-mono text-[10px] uppercase tracking-[0.12em] sm:text-[11px] ${
                      reached
                        ? "font-semibold text-on-surface"
                        : "text-on-surface-variant"
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>
        ) : null}

        {order.statusHistory?.length && order.paymentStatus !== "PENDING" ? (
          <ol className="mt-6 space-y-2 border-t border-outline-variant pt-4">
            {order.statusHistory.map((entry) => (
              <li key={entry.id} className="font-body text-body-md text-on-surface-variant">
                <span className="font-label text-label-sm text-on-surface">{entry.toStatus}</span>
                {" · "}
                {new Date(entry.createdAt).toLocaleString("en-IN")}
                {entry.reason ? ` · ${entry.reason}` : ""}
              </li>
            ))}
          </ol>
        ) : null}

        <div className="mt-6">
          <CustomerOrderActions
            orderId={order.id}
            orderNumber={order.orderNumber}
            status={order.status}
            paymentStatus={order.paymentStatus}
            email={email ?? order.email}
            token={token}
            allowManage={allowManage}
          />
        </div>
      </div>

      {shipment && order.paymentStatus !== "PENDING" ? (
        <div className="mt-6 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <span className="font-mono text-mono-sm text-secondary">SHIPMENT</span>
          <p className="mt-2 font-title text-title-md text-on-surface">
            {shipment.courierName ?? "Courier"} · {shipment.status}
          </p>
          {shipment.simulated ? (
            <p className="mt-1 font-label text-label-sm text-on-surface-variant">
              Preview fulfilment record — no commercial carrier booking has been placed.
            </p>
          ) : null}
          {rtoMessage ? (
            <p className="mt-1 font-body text-body-md text-on-surface-variant">{rtoMessage}</p>
          ) : null}
          {shipment.trackingUrl && !shipment.simulated ? (
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              <a className="text-primary underline" href={shipment.trackingUrl} target="_blank" rel="noreferrer">
                Courier tracking
              </a>
            </p>
          ) : null}
          {shipment.awb ? (
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              AWB {shipment.awb}
            </p>
          ) : null}
          {shipment.estimatedDelivery ? (
            <p className="mt-1 font-body text-body-md text-on-surface-variant">
              Estimated delivery {new Date(shipment.estimatedDelivery).toLocaleDateString("en-IN")}
            </p>
          ) : null}
          {order.address ? (
            <p className="mt-2 font-body text-body-md text-on-surface-variant">
              Delivery address: {address.fullName}, {address.line1}, {address.city} {address.pincode}
            </p>
          ) : null}
          {shipment.events && shipment.events.length > 0 ? (
            <ul className="mt-3 space-y-1 font-label text-label-sm text-on-surface-variant">
              {shipment.events.map((event) => (
                <li key={event.id}>
                  {event.status}
                  {event.location ? ` · ${event.location}` : ""}
                  {event.message ? ` — ${event.message}` : ""}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {invoice ? (
        <div className="mt-6 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <span className="font-mono text-mono-sm text-secondary">INVOICE</span>
          <dl className="mt-3 grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
            <div>
              Invoice number
              <p className="font-title text-title-md text-on-surface">{invoice.invoiceNumber}</p>
            </div>
            <div>
              Invoice date
              <p className="text-on-surface">
                {new Date(invoice.invoiceDate ?? invoice.issuedAt).toLocaleString("en-IN")}
              </p>
            </div>
            <div>
              Payment status
              <p className="text-on-surface">
                {invoice.paymentMethod ?? order.paymentMethod} · {invoice.paymentStatus ?? order.paymentStatus}
              </p>
            </div>
            <div>
              Amount
              <p className="text-on-surface">{inr(invoice.total)}</p>
            </div>
          </dl>
          <a
            className="btn-line mt-3 inline-flex"
            href={`/api/orders/${encodeURIComponent(order.orderNumber)}/invoice?${new URLSearchParams({
              ...(token ? { token } : email ? { email } : {}),
            }).toString()}`}
          >
            Download Invoice
          </a>
        </div>
      ) : order.paymentStatus === "PENDING" ? (
        <div className="mt-6 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <span className="font-mono text-mono-sm text-secondary">INVOICE</span>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            The tax invoice is issued after payment is verified.
          </p>
        </div>
      ) : null}

      <div className="mt-6 grid gap-gutter-lg md:grid-cols-[1.3fr_0.9fr]">
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <h2 className="font-title text-title-lg text-on-surface">Items &amp; summary</h2>
          <div className="mt-4 divide-y divide-outline-variant border-y border-outline-variant">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex justify-between py-3 font-body text-body-md"
              >
                <span>
                  {item.name}{" "}
                  <span className="text-on-surface-variant">× {item.qty}</span>
                </span>
                <span className="font-mono text-mono-md tabular-nums">
                  {inr(item.price * item.qty)}
                </span>
              </div>
            ))}
          </div>
          <div className="mt-4 space-y-2 font-body text-body-md">
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Discount</span>
              <span>{order.discount ? `−${inr(order.discount)}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Points redeemed</span>
              <span>{order.pointsUsed ? `−${inr(order.pointsUsed)}` : "—"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-on-surface-variant">Shipping</span>
              <span>{order.shipping ? inr(order.shipping) : "FREE"}</span>
            </div>
            <div className="flex justify-between border-t border-outline-variant pt-2 font-title text-title-md text-on-surface">
              <span>Total</span>
              <span className="font-mono text-headline-md tabular-nums">
                {inr(order.total)}
              </span>
            </div>
            {order.pointsEarned > 0 && order.paymentStatus !== "PENDING" ? (
              <p className="pt-1 font-label text-label-sm text-primary">
                +{order.pointsEarned} Seravia Points earned on this order
              </p>
            ) : null}
          </div>
        </div>

        <div className="h-fit rounded-xl border border-outline-variant bg-surface-low p-gutter-lg font-body text-body-md leading-relaxed">
          <span className="font-mono text-mono-sm text-secondary">SHIPPING ADDRESS</span>
          <p className="mt-3 font-title text-title-md text-on-surface">{address.fullName}</p>
          <p className="text-on-surface/80">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ""}
          </p>
          <p className="text-on-surface/80">
            {address.city}, {address.state} {address.pincode}
          </p>
          <p className="mt-2 text-on-surface-variant">{address.phone}</p>
          <p className="text-on-surface-variant">{order.email}</p>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/shop" className="btn">
          Continue shopping
        </Link>
        <Link href="/account" className="btn-line">
          View my account
        </Link>
      </div>
    </div>
  );
}
