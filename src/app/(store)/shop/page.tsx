import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";
import { CATEGORIES, CONCERNS, SKIN_TYPES, categoryName, concernBySlug } from "@/lib/catalog";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";
import { RecentlyViewed } from "@/components/product/recently-viewed";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Shop" };

function one(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function buildShopUrl(next: {
  category?: string;
  concern?: string;
  skin?: string;
  sort?: string;
}) {
  const params = new URLSearchParams();
  if (next.category) params.set("category", next.category);
  if (next.concern) params.set("concern", next.concern);
  if (next.skin) params.set("skin", next.skin);
  if (next.sort && next.sort !== "featured") params.set("sort", next.sort);
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const concern = one(params.concern);
  const category = one(params.category);
  const skin = one(params.skin);
  const sort = one(params.sort) ?? "featured";

  const products = store.products.filter((product) => {
    if (!product.active) return false;
    if (category && product.category !== category) return false;
    if (concern && !product.concerns.includes(concern)) return false;
    if (skin && !product.skinTypes.includes(skin)) return false;
    return true;
  });

  const sorted = [...products].sort((a, b) => {
    if (sort === "price-asc") return a.price - b.price;
    if (sort === "price-desc") return b.price - a.price;
    if (sort === "rating") return b.ratingAvg - a.ratingAvg;
    return a.featured - b.featured;
  });

  const hasFilters = Boolean(category || concern || skin);
  const allActive = store.products.filter((product) => product.active);

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="flex flex-col gap-gutter-lg rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-lg lg:p-gutter-xl">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-mono-sm text-secondary">CLINICAL CATALOG</span>
          <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end sm:justify-between">
            <div>
              <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
                Shop all formulations
              </h1>
              <p className="mt-2 max-w-xl font-body text-body-md text-on-surface-variant">
                Named actives, disclosed concentrations, fragrance-free vehicles built for Indian
                skin and humidity.
              </p>
            </div>
            <Link href="/routine" className="btn-line w-full text-label-sm sm:w-auto">
              Not sure? Build your routine →
            </Link>
          </div>
        </div>

        <div
          className="-mx-1 flex flex-wrap items-center gap-2 overflow-x-auto px-1 pb-1 sm:gap-gutter-sm"
          role="group"
          aria-label="Product categories"
        >
          <Link
            href={buildShopUrl({ concern, skin, sort })}
            className={`rounded-full border px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change sm:px-gutter-md sm:py-2 sm:text-label-lg ${
              !category
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
            }`}
          >
            All Categories ({allActive.length})
          </Link>
          {CATEGORIES.map((item) => {
            const active = category === item.slug;
            const count = allActive.filter((product) => product.category === item.slug).length;
            return (
              <Link
                key={item.slug}
                href={buildShopUrl({
                  category: active ? undefined : item.slug,
                  concern,
                  skin,
                  sort,
                })}
                className={`rounded-full border px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change sm:px-gutter-md sm:py-2 sm:text-label-lg ${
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

      <div className="grid gap-4 rounded-lg border border-outline-variant bg-surface-lowest p-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
              Concern:
            </span>
            {CONCERNS.map((item) => {
              const active = concern === item.slug;
              return (
                <Link
                  key={item.slug}
                  href={buildShopUrl({
                    category,
                    concern: active ? undefined : item.slug,
                    skin,
                    sort,
                  })}
                  className={`rounded-md px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change ${
                    active
                      ? "bg-primary font-medium text-primary-on"
                      : "bg-surface-low text-on-surface/80 hover:bg-surface-container"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-mono-sm uppercase text-on-surface-variant">
              Skin type:
            </span>
            {SKIN_TYPES.map((item) => {
              const active = skin === item;
              return (
                <Link
                  key={item}
                  href={buildShopUrl({
                    category,
                    concern,
                    skin: active ? undefined : item,
                    sort,
                  })}
                  className={`rounded-md border px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change ${
                    active
                      ? "border-primary bg-primary text-primary-on"
                      : "border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary hover:text-on-surface"
                  }`}
                >
                  {item}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <span className="mr-1 font-mono text-mono-sm uppercase text-on-surface-variant">
            Sort:
          </span>
          {[
            ["featured", "Featured"],
            ["price-asc", "Price ↑"],
            ["price-desc", "Price ↓"],
            ["rating", "Top rated"],
          ].map(([key, label]) => (
            <Link
              key={key}
              href={buildShopUrl({ category, concern, skin, sort: key })}
              className={`rounded-md px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change ${
                sort === key
                  ? "bg-on-surface font-medium text-surface"
                  : "text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-mono text-mono-sm uppercase tabular-nums text-on-surface-variant">
            Showing {sorted.length} {sorted.length === 1 ? "formulation" : "formulations"}
          </span>
          {category ? (
            <Link
              href={buildShopUrl({ concern, skin, sort })}
              className="rounded-full bg-surface-container px-2.5 py-1 font-label text-label-sm text-on-surface hover:bg-surface-high"
            >
              {categoryName(category)} ×
            </Link>
          ) : null}
          {concern ? (
            <Link
              href={buildShopUrl({ category, skin, sort })}
              className="rounded-full bg-surface-container px-2.5 py-1 font-label text-label-sm text-on-surface hover:bg-surface-high"
            >
              {concernBySlug(concern)?.name ?? concern} ×
            </Link>
          ) : null}
          {skin ? (
            <Link
              href={buildShopUrl({ category, concern, sort })}
              className="rounded-full bg-surface-container px-2.5 py-1 font-label text-label-sm text-on-surface hover:bg-surface-high"
            >
              {skin} skin ×
            </Link>
          ) : null}
        </div>
        {hasFilters ? (
          <Link
            href="/shop"
            className="font-label text-label-sm text-primary underline underline-offset-4"
          >
            Clear all filters
          </Link>
        ) : null}
      </div>

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-low p-10 text-center">
          <p className="font-headline text-headline-md text-on-surface">
            No formulas match those exact filters.
          </p>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            Try removing one filter or browse our full range.
          </p>
          <Link href="/shop" className="btn mt-6">
            View all formulas
          </Link>
        </div>
      ) : (
        <div className="grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sorted.map((product) => (
            <ProductCard key={product.id} product={toCard(product)} />
          ))}
        </div>
      )}

      <div className="mt-4">
        <RecentlyViewed products={allActive.map(toCard)} />
      </div>
    </div>
  );
}
