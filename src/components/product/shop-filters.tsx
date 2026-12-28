"use client";

import { useState } from "react";
import Link from "next/link";
import { CONCERNS, SKIN_TYPES } from "@/lib/catalog";

type Props = {
  category?: string;
  concern?: string;
  skin?: string;
  sort: string;
  totalResults: number;
};

function buildUrl(next: {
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

const SORT_OPTIONS: Array<[string, string]> = [
  ["featured", "Featured"],
  ["price-asc", "Price: Low to High"],
  ["price-desc", "Price: High to Low"],
  ["rating", "Customer ratings"],
];

export function ShopFilters({
  category,
  concern,
  skin,
  sort,
  totalResults,
}: Props) {
  const [open, setOpen] = useState(false);
  const activeCount = [concern, skin, sort !== "featured" ? sort : ""].filter(Boolean).length;
  const currentSortLabel =
    SORT_OPTIONS.find(([key]) => key === sort)?.[1] ?? "Featured";

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 border-y border-outline-variant/80 py-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-expanded={open}
            aria-controls="shop-filter-panel"
            onClick={() => setOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 font-label text-label-sm text-on-surface transition-colors hover:border-primary"
          >
            <span className="material-symbols-outlined !text-[15px]" aria-hidden="true">
              tune
            </span>
            <span>Filter &amp; Sort</span>
            {activeCount > 0 ? (
              <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 font-mono text-[10px] text-primary-on">
                {activeCount}
              </span>
            ) : null}
          </button>

          <span className="font-mono text-[11px] uppercase tabular-nums text-on-surface-variant">
            {totalResults} {totalResults === 1 ? "product" : "products"}
          </span>
        </div>

        <div className="hidden items-center gap-1 lg:flex">
          <span className="mr-1 font-mono text-[10px] uppercase text-on-surface-variant">
            Sort:
          </span>
          {SORT_OPTIONS.map(([key, label]) => (
            <Link
              key={key}
              href={buildUrl({ category, concern, skin, sort: key })}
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

        <span className="font-label text-[11px] text-on-surface-variant lg:hidden">
          {currentSortLabel}
        </span>
      </div>

      {open ? (
        <div
          id="shop-filter-panel"
          className="rounded-md border border-outline-variant bg-surface-lowest p-3.5 shadow-sm"
        >
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] uppercase text-on-surface-variant">
                Concern:
              </span>
              {CONCERNS.map((item) => {
                const active = concern === item.slug;
                return (
                  <Link
                    key={item.slug}
                    href={buildUrl({
                      category,
                      concern: active ? undefined : item.slug,
                      skin,
                      sort,
                    })}
                    onClick={() => setOpen(false)}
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

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 font-mono text-[10px] uppercase text-on-surface-variant">
                Skin type:
              </span>
              {SKIN_TYPES.map((item) => {
                const active = skin === item;
                return (
                  <Link
                    key={item}
                    href={buildUrl({
                      category,
                      concern,
                      skin: active ? undefined : item,
                      sort,
                    })}
                    onClick={() => setOpen(false)}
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

            <div className="flex flex-wrap items-center gap-1.5 border-t border-outline-variant/70 pt-2.5 lg:hidden">
              <span className="mr-1 font-mono text-[10px] uppercase text-on-surface-variant">
                Sort:
              </span>
              {SORT_OPTIONS.map(([key, label]) => (
                <Link
                  key={key}
                  href={buildUrl({ category, concern, skin, sort: key })}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-2.5 py-1 font-label text-label-sm transition-colors duration-state-change ${
                    sort === key
                      ? "bg-on-surface font-medium text-surface"
                      : "bg-surface-low text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {label}
                </Link>
              ))}
            </div>

            {activeCount > 0 || category ? (
              <div className="flex justify-end border-t border-outline-variant/70 pt-2">
                <Link
                  href="/shop"
                  onClick={() => setOpen(false)}
                  className="font-label text-label-sm text-primary underline underline-offset-4"
                >
                  Clear all filters
                </Link>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
