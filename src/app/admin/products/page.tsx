import Link from "next/link";
import { listProducts, productShippingGaps } from "@/server/data";
import { AdminProductTable } from "@/components/admin/admin-product-table";

export default async function AdminProducts() {
  const [products, gaps] = await Promise.all([
    listProducts({ admin: true, limit: 100 }),
    productShippingGaps(),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Products &amp; Inventory
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            {products.length} formulations in the clinical catalog
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/media"
            className="inline-flex items-center whitespace-nowrap rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Image library
          </Link>
          <Link href="/admin/products/shipping" className="btn">
            Shipping data
          </Link>
          <Link href="/admin/products/new" className="btn">
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              add
            </span>
            New formulation
          </Link>
        </div>
      </div>

      {gaps.length ? (
        <section className="rounded-xl border border-error/40 bg-surface-lowest p-4">
          <h2 className="font-title text-title-md text-on-surface">
            Products needing shipping confirmation
          </h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Review SKU, HSN, GST, weight, and dimensions before live shipping.
            Historical catalog values were left unchanged and still need warehouse confirmation.
          </p>
          <ul className="mt-3 space-y-2">
            {gaps.map((product) => (
              <li key={product.id} className="font-body text-body-md text-on-surface">
                <Link
                  href={`/admin/products/${product.id}`}
                  className="text-primary underline underline-offset-4"
                >
                  {product.name}
                </Link>
                <span className="ml-2 font-mono text-mono-sm text-on-surface-variant">
                  {product.sku}
                </span>
                <span className="mt-0.5 block text-on-surface-variant">
                  {product.issues.join(" ")}
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <AdminProductTable products={products} />
    </div>
  );
}
