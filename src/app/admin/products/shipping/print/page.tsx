import Link from "next/link";
import { PrintSheetButton } from "@/components/admin/print-sheet-button";
import { productShippingData } from "@/server/data";

export default async function AdminMeasurementPrintSheetPage() {
  const products = await productShippingData();
  const sorted = [...products].sort((a, b) => a.sku.localeCompare(b.sku));

  return (
    <div className="flex flex-col gap-4 bg-surface-lowest p-4 text-on-surface print:p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant pb-4 print:border-black">
        <div>
          <h1 className="font-headline text-headline-md text-on-surface print:text-lg">
            SERAVIA LIFE SCIENCES – WAREHOUSE PRODUCT MEASUREMENT SHEET
          </h1>
          <p className="mt-1 font-body text-label-sm text-on-surface-variant print:text-xs">
            Enter actual physical measurements in retail unit packaging (do NOT add outer
            shipping carton weight or padding). Do not enter guessed values. All recorded
            measurements require separate administrator verification before live shipping.
          </p>
        </div>
        <div className="flex flex-wrap gap-2 print:hidden">
          <PrintSheetButton />
          <a
            href="/api/admin/products/measurement-sheet"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Download PDF
          </a>
          <Link
            href="/admin/products/shipping/import"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Back to import
          </Link>
        </div>
      </div>

      <div className="overflow-auto print:overflow-visible">
        <table className="w-full border-collapse border border-outline-variant text-left text-xs print:border-black">
          <thead className="bg-surface-low print:bg-gray-100">
            <tr>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                SKU
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Product Name
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Actual Weight (g)
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Length (cm)
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Breadth (cm)
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Height (cm)
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                HSN
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                GST (%)
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Measured By
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Measurement Date
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Verified By
              </th>
              <th className="border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Verification Date
              </th>
              <th className="w-40 border border-outline-variant px-2 py-2 font-semibold print:border-black">
                Notes
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((product) => (
              <tr key={product.id} className="h-14 align-middle print:h-12">
                <td className="border border-outline-variant px-2 py-2 font-mono font-semibold print:border-black">
                  {product.sku}
                </td>
                <td className="border border-outline-variant px-2 py-2 print:border-black">
                  {product.name}
                </td>
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
                <td className="border border-outline-variant px-2 py-2 print:border-black" />
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="font-mono text-[11px] text-on-surface-variant print:text-black">
        Active physical SKUs: {sorted.length} · GST slabs allowed: 0, 5, 12, 18, 28% · HSN: 4, 6,
        or 8 digits · Fragile/Physical: Yes/No · Printed for manual warehouse recording.
      </p>
    </div>
  );
}
