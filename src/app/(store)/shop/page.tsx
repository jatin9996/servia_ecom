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

  return (
    <div className="page py-10">
      <div className="rounded-xl border border-line bg-ivory px-6 py-8 sm:px-8">
        <p className="eyebrow">Clinical Range</p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-4xl tracking-tight text-ink sm:text-5xl">
              Shop all formulas
            </h1>
            <p className="mt-2 max-w-xl text-sm text-ink/75">
              Named actives, disclosed concentrations, fragrance-free vehicles built for Indian skin and humidity.
            </p>
          </div>
          <Link href="/routine" className="btn-line text-xs">
            Not sure? Build your 4-step routine →
          </Link>
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-8 flex flex-wrap items-center gap-2">
        <Link
          href={buildShopUrl({ concern, skin, sort })}
          className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition ${
            !category
              ? "border-ink bg-ink text-ivory"
              : "border-line bg-paper text-ink hover:border-ink"
          }`}
        >
          All categories
        </Link>
        {CATEGORIES.map((item) => {
          const active = category === item.slug;
          return (
            <Link
              key={item.slug}
              href={buildShopUrl({
                category: active ? undefined : item.slug,
                concern,
                skin,
                sort,
              })}
              className={`rounded-full border px-4 py-2 text-xs font-medium uppercase tracking-[0.12em] transition ${
                active
                  ? "border-ink bg-ink text-ivory"
                  : "border-line bg-paper text-ink hover:border-ink"
              }`}
            >
              {item.name}
            </Link>
          );
        })}
      </div>

      {/* Concern + Skin Type + Sort Toolbar */}
      <div className="mt-5 grid gap-4 rounded-lg border border-line bg-ivory p-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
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
                  className={`rounded-md px-2.5 py-1 text-xs transition ${
                    active
                      ? "bg-clay font-medium text-ivory"
                      : "bg-paper text-ink/80 hover:bg-sand"
                  }`}
                >
                  {item.name}
                </Link>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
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
                  className={`rounded-md border px-2.5 py-1 text-xs transition ${
                    active
                      ? "border-clay bg-clay text-ivory"
                      : "border-line bg-paper text-stone hover:border-ink hover:text-ink"
                  }`}
                >
                  {item}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 border-t border-line pt-3 lg:border-l lg:border-t-0 lg:pl-4 lg:pt-0">
          <span className="mr-1 text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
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
              className={`rounded-md px-2.5 py-1 text-xs transition ${
                sort === key
                  ? "bg-ink font-medium text-ivory"
                  : "text-stone hover:bg-sand hover:text-ink"
              }`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>

      {/* Active filter summary */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="font-medium uppercase tracking-[0.16em] text-stone">
            Showing {sorted.length} {sorted.length === 1 ? "formula" : "formulas"}
          </span>
          {category ? (
            <Link
              href={buildShopUrl({ concern, skin, sort })}
              className="rounded-full bg-sand px-2.5 py-1 text-ink hover:bg-line"
            >
              {categoryName(category)} ×
            </Link>
          ) : null}
          {concern ? (
            <Link
              href={buildShopUrl({ category, skin, sort })}
              className="rounded-full bg-sand px-2.5 py-1 text-ink hover:bg-line"
            >
              {concernBySlug(concern)?.name ?? concern} ×
            </Link>
          ) : null}
          {skin ? (
            <Link
              href={buildShopUrl({ category, concern, sort })}
              className="rounded-full bg-sand px-2.5 py-1 text-ink hover:bg-line"
            >
              {skin} skin ×
            </Link>
          ) : null}
        </div>
        {hasFilters ? (
          <Link href="/shop" className="text-xs font-medium text-clay underline underline-offset-4">
            Clear all filters
          </Link>
        ) : null}
      </div>

      {sorted.length === 0 ? (
        <div className="mt-10 rounded-xl border border-line bg-ivory p-10 text-center">
          <p className="font-serif text-3xl text-ink">No formulas match those exact filters.</p>
          <p className="mt-2 text-sm text-stone">Try removing one filter or browse our full range.</p>
          <Link href="/shop" className="btn mt-6">
            View all formulas
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {sorted.map((product) => (
            <ProductCard key={product.id} product={toCard(product)} />
          ))}
        </div>
      )}

      <div className="mt-12">
        <RecentlyViewed
          products={store.products.filter((product) => product.active).map(toCard)}
        />
      </div>
    </div>
  );
}
