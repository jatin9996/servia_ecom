import { notFound } from "next/navigation";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { adminOrder } from "@/server/data";
import { OrderStatus } from "@/components/admin/order-status";
import { ShipmentActions } from "@/components/admin/shipment-actions";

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
  const order = await adminOrder(id);
  if (!order) notFound();
  const address = order.address as Address;
  const shipment =
    order.shipments?.find((item) => item.status !== "CANCELLED") ?? order.shipments?.[0];
  const canShip = ["CONFIRMED", "PACKED", "SHIPPED"].includes(order.status);

  return (
    <div className="flex max-w-3xl flex-col gap-gutter-lg">
      <div>
        <Link
          href="/admin/orders"
          className="inline-flex items-center gap-1 font-label text-label-sm text-primary hover:underline"
        >
          <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
            arrow_back
          </span>
          Back to orders
        </Link>
        <h1 className="mt-2 font-headline text-headline-md text-on-surface">
          {order.orderNumber}
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {order.email} · {order.paymentMethod} · {order.paymentStatus}
        </p>
        {order.razorpayPaymentId ? (
          <p className="mt-0.5 font-mono text-mono-sm text-on-surface-variant">
            Payment ID: {order.razorpayPaymentId}
          </p>
        ) : null}
        {order.invoice ? (
          <p className="mt-2 font-body text-body-md">
            Tax invoice{" "}
            <Link href={`/admin/invoices/${order.invoice.id}`} className="text-primary underline">
              {order.invoice.invoiceNumber}
            </Link>
          </p>
        ) : null}
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <OrderStatus id={order.id} status={order.status} />
      </div>

      {order.statusHistory?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <h2 className="font-title text-title-lg text-on-surface">Status history</h2>
          <ol className="mt-3 space-y-2">
            {order.statusHistory.map((entry) => (
              <li key={entry.id} className="font-body text-body-md text-on-surface-variant">
                <span className="font-label text-label-sm text-on-surface">
                  {entry.fromStatus ? `${entry.fromStatus} → ${entry.toStatus}` : entry.toStatus}
                </span>
                {" · "}
                {entry.source}
                {" · "}
                {new Date(entry.createdAt).toLocaleString("en-IN")}
                {entry.reason ? ` · ${entry.reason}` : ""}
              </li>
            ))}
          </ol>
        </div>
      ) : null}

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <h2 className="font-title text-title-lg text-on-surface">Shipping information</h2>
        {shipment ? (
          <dl className="mt-3 grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
            <div>Shiprocket order ID: {shipment.providerOrderId ?? "Pending"}</div>
            <div>Shipment ID: {shipment.shipmentId ?? "Pending"}</div>
            <div>AWB: {shipment.awb ?? "Pending"}</div>
            <div>Courier: {shipment.courierName ?? "Pending"}</div>
            <div>Shipping charge: {shipment.freightCharge ?? 0}</div>
            <div>Shipment status: {shipment.status}</div>
            <div>Pickup status: {shipment.pickupStatus ?? "Not scheduled"}</div>
            <div>
              Tracking:{" "}
              {shipment.trackingUrl ? (
                <a className="text-primary underline" href={shipment.trackingUrl} target="_blank" rel="noreferrer">
                  Open tracking
                </a>
              ) : (
                "Pending"
              )}
            </div>
            <div>
              Estimated delivery:{" "}
              {shipment.estimatedDelivery
                ? new Date(shipment.estimatedDelivery).toLocaleDateString("en-IN")
                : "Pending"}
            </div>
          </dl>
        ) : (
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            {canShip
              ? "Sync this order after payment or COD confirmation. Courier booking waits for admin approval."
              : "Confirm the order before fulfilment."}
          </p>
        )}
        {canShip ? (
          <div className="mt-4">
            <ShipmentActions
              shipmentId={shipment?.id}
              orderId={order.id}
              status={shipment?.status}
              awb={shipment?.awb}
              labelUrl={shipment?.labelUrl}
              invoiceUrl={shipment?.invoiceUrl}
              manifestUrl={shipment?.manifestUrl}
            />
          </div>
        ) : null}
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <h2 className="font-title text-title-lg text-on-surface">Items &amp; breakdown</h2>
        <div className="mt-4 divide-y divide-outline-variant border-y border-outline-variant">
          {order.items.map((item) => (
            <div
              key={item.id}
              className="flex justify-between py-3 font-body text-body-md"
            >
              <span>
                {item.name} × {item.qty}
              </span>
              <span className="font-mono text-mono-md tabular-nums">
                {inr(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 space-y-1.5 font-body text-body-md">
          <div className="flex justify-between text-on-surface-variant">
            <span>Discount {order.couponCode ?? ""}</span>
            <span>{inr(order.discount)}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Points</span>
            <span>{inr(order.pointsUsed)}</span>
          </div>
          <div className="flex justify-between text-on-surface-variant">
            <span>Shipping</span>
            <span>{inr(order.shipping)}</span>
          </div>
          <div className="flex justify-between border-t border-outline-variant pt-2 font-title text-title-md text-on-surface">
            <span>Total</span>
            <span className="font-mono text-headline-md tabular-nums">
              {inr(order.total)}
            </span>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md leading-relaxed">
        <span className="font-mono text-mono-sm text-secondary">DELIVERY ADDRESS</span>
        <p className="mt-2 font-title text-title-md text-on-surface">
          {address.fullName} · {address.phone}
        </p>
        <p className="text-on-surface/80">
          {address.line1}
          {address.line2 ? `, ${address.line2}` : ""}
        </p>
        <p className="text-on-surface/80">
          {address.city}, {address.state} {address.pincode}
        </p>
        {order.note ? (
          <p className="mt-2 text-on-surface-variant">Note: {order.note}</p>
        ) : null}
      </div>
    </div>
  );
}
