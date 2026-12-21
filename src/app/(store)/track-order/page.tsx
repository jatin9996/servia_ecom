import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/checkout/track-order-form";
import { trackShipment } from "@/server/data";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Look up your Seravia order status and dispatch details.",
};

export default async function TrackOrderPage({
  searchParams,
}: {
  searchParams: Promise<{ awb?: string }>;
}) {
  const { awb } = await searchParams;
  const shipment = awb ? await trackShipment(awb) : null;

  return (
    <div className="page flex flex-col gap-6 py-14">
      {awb ? (
        <div className="mx-auto w-full max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          {shipment ? (
            <>
              <span className="font-mono text-mono-sm text-secondary">AWB {shipment.awb}</span>
              <h2 className="mt-2 font-title text-title-lg text-on-surface">
                {shipment.courierName ?? "Courier"} · {shipment.status}
              </h2>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                Order {shipment.orderNumber}
                {shipment.destination
                  ? ` · ${shipment.destination.city} ${shipment.destination.pincode}`
                  : ""}
              </p>
              {shipment.trackingUrl ? (
                <p className="mt-1 font-body text-body-md">
                  <a className="text-primary underline" href={shipment.trackingUrl} target="_blank" rel="noreferrer">
                    Open courier tracking
                  </a>
                </p>
              ) : null}
              {shipment.estimatedDelivery ? (
                <p className="mt-1 font-body text-body-md text-on-surface-variant">
                  Estimated delivery {new Date(shipment.estimatedDelivery).toLocaleDateString("en-IN")}
                </p>
              ) : null}
              <ul className="mt-3 space-y-1 font-label text-label-sm text-on-surface-variant">
                {shipment.events.map((event) => (
                  <li key={event.id}>
                    {event.status}
                    {event.message ? ` — ${event.message}` : ""}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="font-body text-body-md text-on-surface-variant">
              No shipment found for AWB {awb}.
            </p>
          )}
        </div>
      ) : null}
      <TrackOrderForm />
    </div>
  );
}
