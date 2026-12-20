"use client";

import { useState } from "react";
import Link from "next/link";
import { ProductCard, type CardProduct } from "@/components/product/card";
import { Reveal } from "@/components/site/reveal";
import { SectionHeading } from "@/components/home/section-heading";

export type LandingProduct = CardProduct & {
  description: string;
  concerns: string[];
};

const filterChips = [
  { id: "all", label: "All products" },
  { id: "pigmentation", label: "Hyperpigmentation" },
  { id: "barrier", label: "Barrier care" },
  { id: "ageing", label: "Ageing concerns" },
  { id: "acne", label: "Blemish control" },
] as const;

export function LandingCatalog({ products }: { products: LandingProduct[] }) {
  const [filter, setFilter] = useState<string>("all");

  const visible =
    filter === "all"
      ? products
      : products.filter((product) => product.concerns.includes(filter));

  return (
    <section id="catalog" className="page scroll-mt-36 py-section-md">
      <SectionHeading
        kicker="Individual formulas"
        title="Shop the Seravia collection."
        copy="Named actives, clear strengths, and products that fit a real daily routine."
        action={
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
        }
      />

      <Reveal>
        <div className="seravia-stagger grid grid-cols-2 items-stretch gap-x-3 gap-y-5 sm:gap-x-5 sm:gap-y-6 md:grid-cols-3 xl:grid-cols-4">
          {visible.map((product) => (
            <ProductCard key={product.productId} product={product} />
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
          View all {products.length} products →
        </Link>
      </div>
    </section>
  );
}
