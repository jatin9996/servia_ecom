"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { Bottle } from "@/components/product/bottle";

export type LandingProduct = Omit<BagItem, "qty"> & {
  description: string;
  whenToUse: string;
  concerns: string[];
  activeLabel: string;
};

const filterChips = [
  { id: "all", label: "All Formulations" },
  { id: "pigmentation", label: "Hyperpigmentation" },
  { id: "barrier", label: "Barrier Repair" },
  { id: "ageing", label: "Retinoids & Aging" },
  { id: "acne", label: "Blemish Control" },
] as const;

export function LandingCatalog({ products }: { products: LandingProduct[] }) {
  const { add } = useCart();
  const { show } = useToast();
  const [filter, setFilter] = useState<string>("all");

  const visible =
    filter === "all"
      ? products.slice(0, 6)
      : products.filter((product) => product.concerns.includes(filter));

  return (
    <section id="catalog" className="page py-section-md">
      <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-lg md:flex-row md:items-end">
        <div className="flex flex-col gap-gutter-xs">
          <h2 className="font-headline text-headline-lg-mobile text-balance text-on-surface lg:text-headline-lg">
            Doctor-Developed Formulations
          </h2>
          <p className="font-body text-body-md text-pretty text-on-surface-variant">
            Filter by clinical concern to inspect active percentages, pH stability, and add
            directly to your bag.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter formulations by skin concern"
          className="flex flex-wrap items-center gap-gutter-sm"
        >
          {filterChips.map((chip) => {
            const active = filter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                aria-pressed={active}
                onClick={() => setFilter(chip.id)}
                className={`inline-flex items-center rounded-full px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change sm:px-gutter-md sm:py-2 sm:text-label-lg ${
                  active
                    ? "bg-primary text-primary-on"
                    : "border border-outline-variant bg-surface-lowest text-on-surface hover:bg-surface-low"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
        {visible.map((product) => (
          <article
            key={product.productId}
            className="flex h-full flex-col justify-between rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg transition-colors duration-state-change hover:border-primary/40"
          >
            <div className="flex flex-col gap-gutter-md">
              <Link
                href={`/shop/${product.slug}`}
                className="group grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-lg bg-surface-low"
              >
                <div className="transition duration-300 group-hover:scale-[1.04]">
                  <Bottle
                    accent={product.accent}
                    mark={product.mark}
                    size={190}
                    title={product.name}
                    category={product.category}
                  />
                </div>
              </Link>

              <header className="flex items-start justify-between gap-gutter-sm">
                <div>
                  <span className="font-mono text-mono-sm uppercase text-secondary">
                    {product.activeLabel}
                  </span>
                  <h3 className="mt-1 font-title text-title-lg leading-snug text-on-surface">
                    <Link href={`/shop/${product.slug}`} className="hover:text-primary">
                      {product.name}
                    </Link>
                  </h3>
                </div>
                <span className="font-mono text-mono-md tabular-nums text-on-surface">
                  {inr(product.price)}
                </span>
              </header>

              <p className="line-clamp-2 font-body text-body-md text-on-surface-variant">
                {product.description}
              </p>
            </div>

            <footer className="mt-gutter-md flex flex-col items-stretch gap-2 border-t border-outline-variant pt-gutter-md sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-sm">
              <span className="min-w-0 truncate font-mono text-mono-sm tabular-nums text-on-surface-variant">
                {product.size} · {product.whenToUse}
              </span>
              <button
                type="button"
                disabled={product.stock < 1}
                onClick={() => {
                  add(product, 1);
                  show(`Added ${product.name} to bag`);
                }}
                className="inline-flex w-full shrink-0 items-center justify-center rounded bg-primary px-gutter-md py-2.5 font-label text-label-sm text-primary-on transition-colors duration-state-change hover:bg-primary-container disabled:cursor-not-allowed disabled:bg-on-surface-variant sm:w-auto sm:text-label-lg"
              >
                {product.stock < 1 ? "Sold out" : "Add to bag"}
              </button>
            </footer>
          </article>
        ))}
      </div>

      {visible.length === 0 ? (
        <p className="py-10 text-center font-body text-body-md text-on-surface-variant">
          No formulations match this concern yet. Try another filter.
        </p>
      ) : null}

      <div className="mt-gutter-xl flex justify-end">
        <Link
          href="/shop"
          className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-container"
        >
          View all {products.length} formulations →
        </Link>
      </div>
    </section>
  );
}
