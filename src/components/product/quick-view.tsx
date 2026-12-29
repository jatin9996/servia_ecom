"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { categoryName } from "@/lib/catalog";
import { ProductMedia } from "@/components/product/product-media";
import { Stars } from "@/components/product/stars";
import { AddToBag } from "@/components/product/add-to-bag";
import type { CardProduct } from "@/components/product/card";

export function QuickViewButton({ product }: { product: CardProduct }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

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
        className="rounded border border-outline-variant bg-surface-lowest/95 px-2.5 py-1 font-label text-label-sm text-on-surface opacity-0 shadow-sm transition-all duration-state-change group-hover:opacity-100 hover:border-primary hover:text-primary focus:opacity-100"
      >
        Quick view
      </button>

      {open && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-50 grid place-items-center bg-on-surface/50 px-4 backdrop-blur-[1px]"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setOpen(false);
              }}
            >
          <div
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            className="relative grid w-full max-w-2xl overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest shadow-sheet sm:grid-cols-[0.9fr_1.1fr]"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setOpen(false);
              }}
              aria-label="Close quick view"
              className="absolute right-3.5 top-3.5 z-10 grid h-8 w-8 place-items-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined !text-[18px]" aria-hidden="true">
                close
              </span>
            </button>

            <div className="relative aspect-[4/5] w-full overflow-hidden bg-surface-low sm:aspect-auto sm:min-h-[340px]">
              <ProductMedia
                src={product.imageUrl}
                alt={product.name}
                accent={product.accent}
                mark={product.mark}
                category={product.category}
                fallbackSize={200}
                sizes="(max-width: 640px) 90vw, 320px"
                paddingClassName="p-6"
              />
            </div>

            <div className="flex flex-col justify-between p-6">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-primary px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-primary-on">
                    {categoryName(product.category)}
                  </span>
                  {product.whenToUse ? (
                    <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-on-surface">
                      {product.whenToUse}
                    </span>
                  ) : null}
                </div>

                <h3 className="mt-3 font-title text-title-lg leading-tight text-on-surface sm:text-headline-md">
                  {product.name}
                </h3>
                <p className="mt-1.5 font-body text-body-md text-on-surface-variant">
                  {product.concernLine}
                </p>

                <div className="mt-3">
                  {product.ratingCount > 0 ? (
                    <Stars value={product.ratingAvg} count={product.ratingCount} />
                  ) : (
                    <span className="font-label text-label-sm text-on-surface-variant">
                      New clinical formula
                    </span>
                  )}
                </div>

                <div className="mt-4 flex items-baseline gap-2 border-y border-outline-variant py-3">
                  <span className="font-mono text-headline-md tabular-nums text-on-surface">
                    {inr(product.price)}
                  </span>
                  {product.mrp > product.price ? (
                    <>
                      <span className="font-mono text-mono-sm text-on-surface-variant line-through">
                        {inr(product.mrp)}
                      </span>
                      <span className="rounded-full bg-surface-low px-2 py-0.5 font-mono text-[11px] text-secondary">
                        {discountPct}% OFF
                      </span>
                    </>
                  ) : null}
                  <span className="ml-auto font-mono text-mono-sm text-on-surface-variant">
                    {product.size}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-3">
                {product.hasVariants ? (
                  <Link
                    href={`/shop/${product.slug}`}
                    onClick={() => setOpen(false)}
                    className="btn w-full"
                  >
                    Select options
                  </Link>
                ) : (
                  <AddToBag product={product} />
                )}
                <Link
                  href={`/shop/${product.slug}`}
                  onClick={() => setOpen(false)}
                  className="btn-line w-full text-xs"
                >
                  View full ingredients &amp; reviews →
                </Link>
              </div>
            </div>
          </div>
        </div>,
            document.body,
          )
        : null}
    </>
  );
}
