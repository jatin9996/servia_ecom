import Link from "next/link";
import { ProductShippingManager } from "@/components/admin/product-shipping-manager";
import { productShippingData } from "@/server/data";

export default async function AdminProductShippingPage() {
  const products = await productShippingData();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Product shipping data
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Enter warehouse-confirmed measurements. Historical defaults stay unverified until an
            administrator marks them verified. Imported measurements arrive as{" "}
            <strong>NEEDS_REVIEW</strong> and require explicit verification below.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <a
            href="/api/admin/products/measurement-template?format=xlsx&mode=populated"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Download Warehouse Measurement Template
          </a>
          <Link href="/admin/products/shipping/import" className="btn">
            Bulk import
          </Link>
          <Link
            href="/admin/products/shipping/import-history"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Import history
          </Link>
          <Link
            href="/admin/products/shipping/print"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Printable sheet
          </Link>
          <Link
            href="/admin/shipping/readiness"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Shipping readiness
          </Link>
        </div>
      </div>
      <ProductShippingManager products={products} />
    </div>
  );
}
