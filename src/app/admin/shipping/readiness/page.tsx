import Link from "next/link";
import { ShippingNav } from "@/components/admin/shipping-nav";
import { shippingCostAnalysis, shippingReadiness } from "@/server/data";

export default async function AdminShippingReadinessPage() {
  const [readiness, costs] = await Promise.all([
    shippingReadiness(),
    shippingCostAnalysis(),
  ]);
  const totals = readiness?.totals;
  const cards = [
    ["Active physical products", totals?.activePhysical],
    ["Verified", totals?.verified],
    ["Unverified", totals?.unverified],
    ["Needs review", totals?.needsReview],
    ["Ready for live shipping", totals?.readyForLiveShipping],
    ["Blocked from live shipping", totals?.blockedFromLiveShipping],
  ] as const;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <span className="font-mono text-mono-sm text-secondary">LOGISTICS READINESS</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">
          Shipping readiness
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Live Shiprocket shipment creation stays blocked until every physical SKU has verified
          measurements. Simulated shipping continues with the current catalog values.
        </p>
        <p className="mt-2 rounded-lg border border-outline-variant bg-surface-low px-3 py-2 font-body text-body-md text-on-surface">
          Imported measurements require administrator verification before live shipping is enabled.
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Link href="/admin/products/shipping" className="btn">
            Manage product shipping data
          </Link>
          <Link
            href="/admin/products/shipping/import"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Bulk measurement import
          </Link>
          <Link
            href="/admin/products/shipping/import-history"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Import history
          </Link>
          <Link
            href="/admin/products/shipping/print"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Printable sheet
          </Link>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
            <p className="font-label text-label-sm text-on-surface-variant">{label}</p>
            <p className="mt-2 font-headline text-headline-md text-on-surface">
              {value ?? "—"}
            </p>
          </div>
        ))}
      </div>
      {readiness ? (
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <h2 className="font-title text-title-md text-on-surface">Central packaging profile</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            {readiness.packaging.note}
          </p>
          <p className="mt-2 font-mono text-mono-sm text-on-surface">
            {readiness.packaging.packagingType} · {readiness.packaging.packagingWeightGrams} g ·
            padding {readiness.packaging.paddingCm} cm · max {readiness.packaging.maxPackageKg} kg ·{" "}
            {readiness.packaging.packagingActive ? "Active" : "Inactive"}
            {readiness.packaging.packagingLengthCm > 0
              ? ` · carton ${readiness.packaging.packagingLengthCm}×${readiness.packaging.packagingBreadthCm}×${readiness.packaging.packagingHeightCm} cm`
              : ""}
          </p>
        </section>
      ) : null}
      {readiness && readiness.products.some((product) => !product.readyForLiveShipping) ? (
        <section className="rounded-xl border border-error/40 bg-surface-lowest p-4">
          <h2 className="font-title text-title-md text-on-surface">
            Blocked from live shipping (
            {readiness.products.filter((product) => !product.readyForLiveShipping).length})
          </h2>
          <ul className="mt-2 space-y-1.5 font-body text-label-sm">
            {readiness.products
              .filter((product) => !product.readyForLiveShipping)
              .map((product) => (
                <li key={product.id} className="text-on-surface">
                  <span className="font-mono font-semibold">{product.sku}</span>{" "}
                  <span className="text-on-surface-variant">({product.name})</span>:{" "}
                  <span className="text-error">
                    {product.issues.join(" ") || "Not verified for live shipping."}
                  </span>
                </li>
              ))}
          </ul>
        </section>
      ) : null}
      <section className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[960px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3 font-medium">Product</th>
              <th className="px-4 py-3 font-medium">SKU</th>
              <th className="px-4 py-3 font-medium">Status</th>
              <th className="px-4 py-3 font-medium">Product size</th>
              <th className="px-4 py-3 font-medium">Packed size</th>
              <th className="px-4 py-3 font-medium">Live ready</th>
            </tr>
          </thead>
          <tbody>
            {(readiness?.products ?? []).map((product) => (
              <tr key={product.id} className="border-t border-outline-variant align-top">
                <td className="px-4 py-3">
                  <Link href="/admin/products/shipping" className="text-primary underline">
                    {product.name}
                  </Link>
                  {product.issues.length ? (
                    <p className="mt-1 font-body text-label-sm text-error">
                      {product.issues.join(" ")}
                    </p>
                  ) : null}
                </td>
                <td className="px-4 py-3 font-mono text-mono-sm">{product.sku}</td>
                <td className="px-4 py-3 font-mono text-mono-sm">{product.measurementStatus}</td>
                <td className="px-4 py-3 font-mono text-mono-sm">
                  {product.weightGrams} g · {product.lengthCm}×{product.breadthCm}×{product.heightCm} cm
                </td>
                <td className="px-4 py-3 font-mono text-mono-sm">
                  {product.packedWeightKg != null
                    ? `${product.packedWeightKg} kg · ${product.packedLengthCm}×${product.packedBreadthCm}×${product.packedHeightCm} cm`
                    : "—"}
                </td>
                <td className="px-4 py-3 font-mono text-mono-sm">
                  {product.readyForLiveShipping ? "Ready" : "Blocked"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      {costs ? (
        <section className="flex flex-col gap-3">
          <h2 className="font-title text-title-md text-on-surface">Shipping cost analysis</h2>
          <p className="font-body text-body-md text-on-surface-variant">{costs.note}</p>
          <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
            <table className="w-full min-w-[860px] text-left">
              <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3 font-medium">Scenario</th>
                  <th className="px-4 py-3 font-medium">Order value</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Checkout fee</th>
                  <th className="px-4 py-3 font-medium">Courier estimate</th>
                  <th className="px-4 py-3 font-medium">Absorbed</th>
                  <th className="px-4 py-3 font-medium">Difference</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                </tr>
              </thead>
              <tbody>
                {costs.scenarios.map((row) => (
                  <tr key={row.label} className="border-t border-outline-variant">
                    <td className="px-4 py-3">{row.label}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.orderValue}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{row.paymentMethod}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.checkoutShippingFee}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.courierFreightEstimate}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.absorbedBySeravia}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.difference}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{row.packageWeightKg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
            <table className="w-full min-w-[860px] text-left">
              <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
                <tr>
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Value</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium">Checkout fee</th>
                  <th className="px-4 py-3 font-medium">Courier estimate</th>
                  <th className="px-4 py-3 font-medium">Absorbed</th>
                  <th className="px-4 py-3 font-medium">Difference</th>
                  <th className="px-4 py-3 font-medium">Weight</th>
                </tr>
              </thead>
              <tbody>
                {costs.orders.map((row) => (
                  <tr key={row.orderId} className="border-t border-outline-variant">
                    <td className="px-4 py-3 font-mono text-mono-sm">{row.orderNumber}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.orderValue}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{row.paymentMethod}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.checkoutShippingFee}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.courierFreightEstimate}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.absorbedBySeravia}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">₹{row.difference}</td>
                    <td className="px-4 py-3 font-mono text-mono-sm">{row.packageWeightKg} kg</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
