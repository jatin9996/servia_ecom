import Link from "next/link";
import { inr } from "@/lib/pricing";
import { listProducts, productShippingGaps } from "@/server/data";
import { Bottle } from "@/components/product/bottle";

export default async function AdminProducts() {
  const [products, gaps] = await Promise.all([
    listProducts({ admin: true }),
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

      <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[720px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3.5 font-medium">Formula</th>
              <th className="px-4 py-3.5 font-medium">SKU</th>
              <th className="px-4 py-3.5 font-medium">Price</th>
              <th className="px-4 py-3.5 font-medium">Stock</th>
              <th className="px-4 py-3.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr
                key={product.id}
                className="border-t border-outline-variant transition-colors duration-state-change hover:bg-surface-low"
              >
                <td className="px-4 py-3.5">
                  <div className="flex items-center gap-3">
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-surface-low">
                      <Bottle
                        accent={product.accent}
                        mark={product.mark}
                        size={36}
                        category={product.category}
                      />
                    </div>
                    <div>
                      <Link
                        href={`/admin/products/${product.id}`}
                        className="font-title text-title-md text-primary underline underline-offset-4"
                      >
                        {product.name}
                      </Link>
                      <span className="mt-0.5 block font-body text-label-sm text-on-surface-variant">
                        {product.concernLine}
                      </span>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-sm text-on-surface-variant">
                  {product.sku}
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums text-on-surface">
                  {inr(product.price)}
                </td>
                <td
                  className={`px-4 py-3.5 font-mono text-mono-md tabular-nums ${
                    product.stock < 12 ? "font-semibold text-secondary" : "text-on-surface"
                  }`}
                >
                  {product.stock}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      product.active
                        ? "bg-primary text-primary-on"
                        : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {product.active ? "Live" : "Hidden"}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
