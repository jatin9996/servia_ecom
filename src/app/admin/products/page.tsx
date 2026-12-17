import Link from "next/link";
import { store } from "@/lib/store";
import { inr } from "@/lib/pricing";

export default async function AdminProducts() {
  const products = [...store.products].sort((a, b) => a.featured - b.featured);
  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog</p>
          <h1 className="mt-1.5 font-serif text-4xl text-ink">Formulas</h1>
        </div>
        <Link href="/admin/products/new" className="btn">
          + New formula
        </Link>
      </div>
      <div className="mt-6 overflow-auto rounded-xl border border-line bg-paper">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="bg-sand text-[11px] uppercase tracking-[0.14em] text-stone">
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
              <tr key={product.id} className="border-t border-line transition hover:bg-ivory">
                <td className="px-4 py-3.5">
                  <Link href={`/admin/products/${product.id}`} className="font-medium text-clay underline underline-offset-4">
                    {product.name}
                  </Link>
                  <span className="mt-0.5 block text-xs text-stone">{product.concernLine}</span>
                </td>
                <td className="px-4 py-3.5 text-stone">{product.sku}</td>
                <td className="px-4 py-3.5 font-medium text-ink">{inr(product.price)}</td>
                <td className={`px-4 py-3.5 ${product.stock < 12 ? "font-semibold text-clay" : "text-ink"}`}>
                  {product.stock}
                </td>
                <td className="px-4 py-3.5">
                  <span
                    className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      product.active ? "bg-sage text-ivory" : "bg-sand text-stone"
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
