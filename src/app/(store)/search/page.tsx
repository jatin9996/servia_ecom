import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim();
  const qLower = query.toLowerCase();
  const products = query
    ? store.products
        .filter(
          (product) =>
            product.active &&
            (product.name.toLowerCase().includes(qLower) ||
              product.concernLine.toLowerCase().includes(qLower) ||
              product.description.toLowerCase().includes(qLower) ||
              product.category.toLowerCase().includes(qLower) ||
              product.ingredients.some((ing) =>
                ing.name.toLowerCase().includes(qLower)
              ))
        )
        .sort((a, b) => a.featured - b.featured)
    : [];

  return (
    <div className="page py-12">
      <div className="rounded-2xl border border-line bg-ivory p-7 sm:p-9">
        <p className="eyebrow">Search</p>
        <h1 className="mt-2 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
          {query ? `Results for “${query}”` : "Search the range"}
        </h1>
        <p className="mt-2 text-sm text-stone">
          {query
            ? `${products.length} ${products.length === 1 ? "formula" : "formulas"} matched`
            : "Try searching niacinamide, SPF, acne, retinol, or barrier."}
        </p>
        <form action="/search" method="get" className="mt-5 flex max-w-md gap-2">
          <input
            name="q"
            defaultValue={query}
            placeholder="Search actives, concerns, or products…"
            className="field"
          />
          <button type="submit" className="btn shrink-0">
            Search
          </button>
        </form>
      </div>

      {query && products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-line bg-paper p-8">
          <p className="font-serif text-2xl text-ink">No matching formulas found.</p>
          <p className="mt-2 text-sm text-stone">
            Try browsing by concern or viewing all formulas.
          </p>
          <Link href="/shop" className="btn mt-5">
            Shop all formulas
          </Link>
        </div>
      ) : null}

      {products.length > 0 ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={toCard(product)} />
          ))}
        </div>
      ) : null}
    </div>
  );
}
