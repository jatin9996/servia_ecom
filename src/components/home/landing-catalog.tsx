"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { Bottle } from "@/components/product/bottle";
import { Reveal } from "@/components/site/reveal";

export type LandingProduct = Omit<BagItem, "qty"> & {
  description: string;
  whenToUse: string;
  concerns: string[];
  activeLabel: string;
};

const filterChips = [
  { id: "all", label: "All products" },
  { id: "pigmentation", label: "Hyperpigmentation" },
  { id: "barrier", label: "Barrier care" },
  { id: "ageing", label: "Ageing concerns" },
  { id: "acne", label: "Blemish control" },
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
      <div className="mb-8 flex flex-col justify-between gap-5 md:mb-10 md:flex-row md:items-end">
        <div className="flex flex-col gap-1.5">
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
            Featured products
          </p>
          <h2 className="font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
            Discover your next skincare favourite.
          </h2>
          <p className="max-w-lg font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
            Thoughtfully selected skincare essentials to complement your everyday
            routine.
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
                className={`inline-flex items-center border-b-2 px-1 py-1.5 font-label text-label-sm transition-colors duration-state-change sm:text-label-lg ${
                  active
                    ? "border-primary text-primary"
                    : "border-transparent text-on-surface-variant hover:text-on-surface"
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      </div>

      <Reveal>
        <div className="seravia-stagger grid grid-cols-2 items-stretch gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3">
        {visible.map((product) => (
          <article key={product.productId} className="group flex h-full flex-col">
            <Link
              href={`/shop/${product.slug}`}
              className="grid aspect-[3/4] w-full place-items-center overflow-hidden sm:aspect-[4/5]"
              style={{
                background: `linear-gradient(160deg, ${product.accent}22 0%, #f4f3f8 48%, #eeedf2 100%)`,
              }}
            >
              <div className="transition duration-300 ease-out group-hover:scale-[1.04]">
                <Bottle
                  accent={product.accent}
                  mark={product.mark}
                  size={118}
                  title={product.name}
                  category={product.category}
                />
              </div>
            </Link>

            <p className="mt-3 font-mono text-[9px] uppercase tracking-[0.14em] text-secondary transition-colors duration-state-change group-hover:text-primary sm:text-[10px]">
              {product.activeLabel}
            </p>
            <h3 className="mt-1 font-title text-[0.9rem] leading-snug text-on-surface underline-offset-4 group-hover:underline sm:text-[1rem]">
              <Link href={`/shop/${product.slug}`}>{product.name}</Link>
            </h3>
            <p className="mt-1.5 line-clamp-2 hidden font-body text-sm text-on-surface-variant sm:block">
              {product.description}
            </p>

            <footer className="mt-auto flex flex-col items-stretch gap-2 border-t border-outline-variant/70 pt-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <p className="font-mono text-sm tabular-nums text-on-surface">
                  {inr(product.price)}
                </p>
                <p className="truncate font-mono text-[9px] uppercase tracking-[0.1em] text-on-surface-variant">
                  {product.size} · {product.whenToUse}
                </p>
              </div>
              <button
                type="button"
                disabled={product.stock < 1}
                onClick={() => {
                  add(product, 1);
                  show(`Added ${product.name} to cart`);
                }}
                className="inline-flex w-full shrink-0 items-center justify-center rounded bg-primary px-3 py-2 font-label text-[11px] text-primary-on transition-transform duration-state-change hover:bg-primary-container active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-on-surface-variant sm:w-auto sm:px-4 sm:text-label-sm"
              >
                {product.stock < 1 ? "Sold out" : "Add to cart"}
              </button>
            </footer>
          </article>
        ))}
        </div>
      </Reveal>

      {visible.length === 0 ? (
        <p className="py-10 text-center font-body text-body-md text-on-surface-variant">
          No products match this concern yet. Try another filter.
        </p>
      ) : null}

      <div className="mt-gutter-xl flex justify-end">
        <Link
          href="/shop"
          className="font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-container"
        >
          Explore details · View all {products.length} products →
        </Link>
      </div>
    </section>
  );
}
