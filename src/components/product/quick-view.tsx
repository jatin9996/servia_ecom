"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { categoryName } from "@/lib/catalog";
import { Bottle } from "@/components/product/bottle";
import { Stars } from "@/components/product/stars";
import { AddToBag } from "@/components/product/add-to-bag";
import type { CardProduct } from "@/components/product/card";

export function QuickViewButton({ product }: { product: CardProduct }) {
  const [open, setOpen] = useState(false);

  const discountPct =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  return (
    <>
      <button
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setOpen(true);
        }}
        className="rounded-md border border-line bg-paper/95 px-2.5 py-1 text-[11px] font-medium text-ink opacity-0 shadow-sm transition group-hover:opacity-100 hover:border-clay hover:text-clay focus:opacity-100"
      >
        Quick view
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4 backdrop-blur-[1px]"
          onClick={() => setOpen(false)}
        >
          <div
            className="relative grid w-full max-w-2xl overflow-hidden rounded-2xl border border-line bg-paper shadow-sheet sm:grid-cols-[0.9fr_1.1fr]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close quick view"
              className="absolute right-3.5 top-3.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-line bg-paper text-sm text-stone hover:text-ink"
            >
              ✕
            </button>

            <div className="grid place-items-center bg-sand p-8">
              <Bottle
                accent={product.accent}
                mark={product.mark}
                size={230}
                title={product.name}
                category={product.category}
              />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-sage px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ivory">
                    {categoryName(product.category)}
                  </span>
                  {product.whenToUse ? (
                    <span className="rounded-full border border-line bg-ivory px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-ink">
                      {product.whenToUse}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 font-serif text-3xl leading-tight text-ink">
                  {product.name}
                </h3>
                <p className="mt-1.5 text-sm text-stone">{product.concernLine}</p>

                <div className="mt-3">
                  {product.ratingCount > 0 ? (
                    <Stars value={product.ratingAvg} count={product.ratingCount} />
                  ) : (
                    <span className="text-xs text-stone">New clinical formula</span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-2 border-y border-line py-3">
                  <span className="text-2xl font-semibold text-ink">{inr(product.price)}</span>
                  {product.mrp > product.price ? (
                    <>
                      <span className="text-sm text-stone line-through">{inr(product.mrp)}</span>
                      <span className="rounded-full bg-sand px-2 py-0.5 text-[11px] font-semibold text-clay">
                        {discountPct}% OFF
                      </span>
                    </>
                  ) : null}
                  <span className="ml-auto text-xs text-stone">{product.size}</span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                <AddToBag product={product} />
                <Link
                  href={`/shop/${product.slug}`}
                  onClick={() => setOpen(false)}
                  className="btn-line w-full text-xs"
                >
                  View full ingredients & reviews →
                </Link>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
