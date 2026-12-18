import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";
import { CATEGORIES } from "@/lib/catalog";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Search" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; category?: string }>;
}) {
  const { q = "", category } = await searchParams;
  const query = q.trim();
  const qLower = query.toLowerCase();
  const allActive = store.products.filter((product) => product.active);

  let products = query
    ? allActive.filter(
        (product) =>
          product.name.toLowerCase().includes(qLower) ||
          product.concernLine.toLowerCase().includes(qLower) ||
          product.description.toLowerCase().includes(qLower) ||
          product.category.toLowerCase().includes(qLower) ||
          product.ingredients.some((ing) => ing.name.toLowerCase().includes(qLower))
      )
    : allActive;

  if (category) {
    products = products.filter((product) => product.category === category);
  }

  products = [...products].sort((a, b) => a.featured - b.featured);

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="flex flex-col gap-gutter-lg rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-xl">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-secondary">
            CLINICAL CATALOG &amp; SEARCH
          </span>
          <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Search Formulations &amp; Categories
          </h1>
        </div>

        <form action="/search" method="get" className="flex flex-col gap-gutter-md sm:flex-row">
          <div className="flex flex-1 items-center gap-gutter-sm rounded-lg border border-outline-variant bg-surface-lowest px-gutter-md focus-within:border-primary">
            <span
              className="material-symbols-outlined text-title-lg text-on-surface-variant"
              aria-hidden="true"
            >
              search
            </span>
            <label htmlFor="catalog-search" className="sr-only">
              Search by active ingredient, concern, or product
            </label>
            <input
              id="catalog-search"
              name="q"
              type="search"
              defaultValue={query}
              placeholder="Search by active ingredient (e.g. Azelaic, Retinol, Ceramide, SPF)..."
              className="w-full border-0 bg-transparent py-3 font-body text-body-md text-on-surface outline-none focus:ring-0"
            />
          </div>
          {category ? <input type="hidden" name="category" value={category} /> : null}
          <button type="submit" className="btn shrink-0 px-gutter-lg">
            Search
          </button>
        </form>

        <div
          role="group"
          aria-label="Product categories"
          className="flex flex-wrap items-center gap-gutter-sm"
        >
          <Link
            href={query ? `/search?q=${encodeURIComponent(query)}` : "/search"}
            className={`rounded-full border px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ${
              !category
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
            }`}
          >
            All Categories ({allActive.length})
          </Link>
          {CATEGORIES.map((item) => {
            const count = allActive.filter((product) => product.category === item.slug).length;
            const active = category === item.slug;
            const href = query
              ? `/search?q=${encodeURIComponent(query)}&category=${item.slug}`
              : `/search?category=${item.slug}`;
            return (
              <Link
                key={item.slug}
                href={active ? (query ? `/search?q=${encodeURIComponent(query)}` : "/search") : href}
                className={`rounded-full border px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ${
                  active
                    ? "border-primary bg-primary text-primary-on"
                    : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
                }`}
              >
                {item.name} ({count})
              </Link>
            );
          })}
        </div>
      </section>

      <p className="font-mono text-mono-sm uppercase tabular-nums text-on-surface-variant">
        {query
          ? `Showing ${products.length} doctor-developed formulation${products.length === 1 ? "" : "s"} for “${query}”`
          : `Showing ${products.length} doctor-developed formulations`}
      </p>

      {products.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-8">
          <p className="font-headline text-headline-md text-on-surface">
            No matching formulas found.
          </p>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            Try browsing by concern or viewing all formulas.
          </p>
          <Link href="/shop" className="btn mt-5">
            Shop all formulas
          </Link>
        </div>
      ) : (
        <div className="grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => (
            <ProductCard key={product.id} product={toCard(product)} />
          ))}
        </div>
      )}
    </div>
  );
}
