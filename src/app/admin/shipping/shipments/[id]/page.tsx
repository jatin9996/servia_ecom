import Link from "next/link";
import { notFound } from "next/navigation";
import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShipmentActions } from "@/components/admin/shipment-actions";
import { getShipment } from "@/server/data";

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const shipment = await getShipment(id);
  if (!shipment) notFound();
  const simulated = Boolean(shipment.simulated || shipment.provider === "SHIPROCKET_SIM");
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <span className="font-mono text-mono-sm text-secondary">SHIPMENT</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">
          {shipment.awb ?? "Shipment details"}
        </h1>
        {simulated ? (
          <p className="mt-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-label text-label-sm">
            Simulated shipment. Labels, tracking, and AWB values are local test data, not Shiprocket records.
          </p>
        ) : null}
      </div>
      <dl className="grid gap-2 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant sm:grid-cols-2">
        <div>Order: {shipment.order?.orderNumber ?? shipment.orderId}</div>
        <div>Customer: {shipment.order?.email ?? "—"}</div>
        <div>Payment: {shipment.order?.paymentMethod ?? "—"} · {shipment.order?.paymentStatus ?? "—"}</div>
        <div>Order status: {shipment.order?.status ?? "—"}</div>
        <div>Provider: {simulated ? "SIMULATED" : shipment.provider ?? "SHIPROCKET"}</div>
        <div>Shipping status: {shipment.status}</div>
        <div>Courier: {shipment.courierName ?? "Pending"}</div>
        <div>AWB: {shipment.awb ?? "Pending"}</div>
        <div>Pickup: {shipment.pickupStatus ?? "Not scheduled"}</div>
        <div>Manifest: {shipment.manifestUrl ? "Generated" : "Not generated"}</div>
        <div>Shipping charge: ₹{shipment.freightCharge ?? 0}</div>
        <div>Sync: {shipment.syncStatus ?? "—"}</div>
        <div>Package weight: {shipment.packageWeightKg ?? "—"} kg</div>
        <div>Chargeable weight: {shipment.chargeableWeightKg ?? "—"} kg</div>
        <div>
          Seravia tax invoice:{" "}
          {shipment.order?.invoice?.invoiceNumber ? (
            <Link className="text-primary underline" href={`/admin/invoices/${shipment.order.invoice.id}`}>
              {shipment.order.invoice.invoiceNumber}
            </Link>
          ) : (
            "Not issued"
          )}
        </div>
        <div>Shiprocket shipping invoice: {shipment.invoiceUrl ? "Available" : "Not generated"}</div>
        <div>
          Retry:{" "}
          {shipment.lastFailedOperation || shipment.syncStatus === "FAILED"
            ? `Eligible for ${shipment.lastFailedOperation ?? "SYNC"} retry`
            : "Not required"}
        </div>
        {shipment.lastError ? <div>Last error: {shipment.lastError}</div> : null}
        {shipment.cancelProviderMessage ? (
          <div>Cancellation: {shipment.cancelProviderMessage}</div>
        ) : null}
        {shipment.isReturn ? <div>Return shipment</div> : null}
        {shipment.ndrCases?.[0] ? (
          <div>NDR: {shipment.ndrCases[0].status}{shipment.ndrCases[0].reason ? ` — ${shipment.ndrCases[0].reason}` : ""}</div>
        ) : null}
        {shipment.rtoCases?.[0] ? (
          <div>RTO: {shipment.rtoCases[0].status}{shipment.rtoCases[0].reason ? ` — ${shipment.rtoCases[0].reason}` : ""}</div>
        ) : null}
      </dl>
      {shipment.packages?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <h2 className="font-title text-title-md text-on-surface">Packages</h2>
          <ul className="mt-3 space-y-1 font-body text-body-md text-on-surface-variant">
            {shipment.packages.map((box) => (
              <li key={box.id}>
                #{box.sequence ?? 1}: {box.weightKg} kg · {box.lengthCm}×{box.breadthCm}×{box.heightCm} cm · volumetric{" "}
                {box.volumetricWeightKg ?? "—"} kg
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <ShipmentActions
        shipmentId={shipment.id}
        orderId={shipment.orderId}
        status={shipment.status}
        awb={shipment.awb}
        labelUrl={shipment.labelUrl}
        invoiceUrl={shipment.invoiceUrl}
        manifestUrl={shipment.manifestUrl}
        simulated={simulated}
        failed={Boolean(shipment.lastFailedOperation || shipment.syncStatus === "FAILED")}
      />
      {shipment.events?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
          <h2 className="font-title text-title-md text-on-surface">Tracking history</h2>
          <ul className="mt-3 space-y-1 font-label text-label-sm text-on-surface-variant">
            {shipment.events.map((event) => (
              <li key={event.id}>
                {event.status}
                {event.message ? ` — ${event.message}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <Link href="/admin/shipping/shipments" className="font-label text-label-sm text-primary underline">
        Back to shipments
      </Link>
    </div>
  );
}
