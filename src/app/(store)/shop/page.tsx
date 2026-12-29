import type { Metadata } from "next";
import Link from "next/link";
import { CATEGORIES, categoryName, concernBySlug } from "@/lib/catalog";
import { listProducts } from "@/server/data";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";
import { RecentlyViewed } from "@/components/product/recently-viewed";
import { ShopFilters } from "@/components/product/shop-filters";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Discover Seravia Lifesciences skincare essentials. Explore products that complement your everyday routine.",
};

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

  const [allActive, sorted] = await Promise.all([
    listProducts(),
    listProducts({ category, concern, skin, sort }),
  ]);

  const hasFilters = Boolean(category || concern || skin);
  const visibleCategories = CATEGORIES.map((item) => ({
    ...item,
    count: allActive.filter((product) => product.category === item.slug).length,
  })).filter((item) => item.count > 0 || category === item.slug);

  return (
    <div className="page flex flex-col gap-3 py-4 sm:gap-4 sm:py-5">
      <section className="flex flex-col gap-2.5 sm:gap-3">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between sm:gap-4">
          <div className="min-w-0">
            <span className="section-kicker !text-[10px]">Shop</span>
            <h1 className="font-headline text-[1.45rem] leading-tight tracking-tight text-on-surface sm:text-[1.75rem] lg:text-[2rem]">
              Discover skincare that fits your everyday.
            </h1>
            <p className="mt-1 hidden max-w-2xl font-body text-sm text-on-surface-variant sm:block">
              Explore our collection of skincare essentials formulated for your daily routine.
            </p>
          </div>
          {allActive.length > 0 ? (
            <Link
              href="/routine"
              className="btn-line hidden shrink-0 px-3.5 py-2 text-label-sm sm:inline-flex"
            >
              Build your routine →
            </Link>
          ) : null}
        </div>

        <div
          className="-mx-1 flex flex-nowrap items-center gap-1.5 overflow-x-auto px-1 pb-0.5 [scrollbar-width:none] sm:flex-wrap sm:gap-2 [&::-webkit-scrollbar]:hidden"
          role="group"
          aria-label="Product categories"
        >
          <Link
            href={buildShopUrl({ concern, skin, sort })}
            className={`shrink-0 rounded-full border px-3 py-1 font-label text-[12px] transition-colors duration-state-change sm:px-3.5 sm:py-1.5 sm:text-label-sm ${
              !category
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
            }`}
          >
            All ({allActive.length})
          </Link>
          {visibleCategories.map((item) => {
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
                className={`shrink-0 rounded-full border px-3 py-1 font-label text-[12px] transition-colors duration-state-change sm:px-3.5 sm:py-1.5 sm:text-label-sm ${
                  active
                    ? "border-primary bg-primary text-primary-on"
                    : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
                }`}
              >
                {item.name} ({item.count})
              </Link>
            );
          })}
        </div>
      </section>

      <ShopFilters
        category={category}
        concern={concern}
        skin={skin}
        sort={sort}
        totalResults={sorted.length}
      />

      {hasFilters ? (
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <Link
              href={buildShopUrl({ concern, skin, sort })}
              className="rounded-full bg-surface-container px-2.5 py-0.5 font-label text-[11px] text-on-surface hover:bg-surface-high"
            >
              {categoryName(category)} ×
            </Link>
          ) : null}
          {concern ? (
            <Link
              href={buildShopUrl({ category, skin, sort })}
              className="rounded-full bg-surface-container px-2.5 py-0.5 font-label text-[11px] text-on-surface hover:bg-surface-high"
            >
              {concernBySlug(concern)?.name ?? concern} ×
            </Link>
          ) : null}
          {skin ? (
            <Link
              href={buildShopUrl({ category, concern, sort })}
              className="rounded-full bg-surface-container px-2.5 py-0.5 font-label text-[11px] text-on-surface hover:bg-surface-high"
            >
              {skin} skin ×
            </Link>
          ) : null}
          <Link
            href="/shop"
            className="font-label text-[11px] text-primary underline underline-offset-4"
          >
            Clear all filters
          </Link>
        </div>
      ) : null}

      {sorted.length === 0 ? (
        <div className="rounded-xl border border-outline-variant bg-surface-low p-8 text-center">
          <p className="font-headline text-headline-md text-on-surface">
            Nothing to show just yet.
          </p>
          <p className="mt-2 font-body text-body-md text-on-surface-variant">
            We couldn&apos;t find products matching your current selection. Try adjusting your
            filters to discover more skincare essentials.
          </p>
          {hasFilters ? (
            <Link href="/shop" className="btn mt-5">
              Clear all filters
            </Link>
          ) : null}
        </div>
      ) : (
        <div
          id="shop-product-grid"
          className="seravia-stagger grid min-w-0 grid-cols-1 items-stretch gap-x-3 gap-y-4 min-[360px]:grid-cols-2 sm:gap-x-4 sm:gap-y-5 md:grid-cols-3 lg:grid-cols-4"
        >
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
