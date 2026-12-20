"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { Bottle } from "@/components/product/bottle";
import type { CardProduct } from "@/components/product/card";

export function BundleCard({
  name,
  tagline,
  whenToUse,
  products,
  label = "SPECIAL COMBO",
}: {
  name: string;
  tagline: string;
  whenToUse: string;
  products: CardProduct[];
  label?: string;
}) {
  const { add } = useCart();
  const { show } = useToast();
  const [added, setAdded] = useState(false);

  const kitPrice = products.reduce((sum, item) => sum + item.price, 0);
  const kitMrp = products.reduce((sum, item) => sum + item.mrp, 0);
  const savings = Math.max(0, kitMrp - kitPrice);
  const discountPct =
    kitMrp > kitPrice ? Math.round((savings / kitMrp) * 100) : 0;
  const anySoldOut = products.some((item) => item.stock < 1);
  const promoHint = kitPrice >= 999 ? "CLINIC200 (₹200 off)" : "WELCOME10 (10% off)";

  return (
    <article className="flex h-full flex-col justify-between overflow-hidden rounded-md border border-accent/70 bg-surface-low shadow-card transition duration-state-change hover:-translate-y-0.5 hover:shadow-sheet">
      <div className="p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="promo-chip">{label}</span>
          <span className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-1 font-label text-[10px] uppercase tracking-[0.12em] text-on-surface-variant">
            {whenToUse} routine
          </span>
        </div>

        <div className="mt-5 flex items-end justify-center gap-2 rounded-md bg-surface-lowest px-3 py-5 sm:gap-3">
          {products.map((product) => (
            <Link
              key={product.productId}
              href={`/shop/${product.slug}`}
              className="transition duration-300 hover:-translate-y-1"
            >
              <Bottle
                accent={product.accent}
                mark={product.mark}
                size={118}
                title={product.name}
                category={product.category}
              />
            </Link>
          ))}
        </div>

        <h2 className="mt-5 font-title text-title-lg leading-tight text-on-surface">{name}</h2>
        <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
          {tagline}
        </p>

        <ul className="mt-4 space-y-1.5 border-t border-outline-variant pt-4 font-label text-label-sm text-on-surface/85">
          {products.map((product) => (
            <li key={product.productId} className="flex items-center justify-between gap-3">
              <Link href={`/shop/${product.slug}`} className="min-w-0 truncate hover:underline">
                {product.name}
              </Link>
              <span className="shrink-0 font-mono text-mono-sm tabular-nums text-on-surface-variant">
                {inr(product.price)}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="border-t border-outline-variant bg-surface-lowest p-5 sm:p-6">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <p className="font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
              Combo price
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="font-mono text-headline-md tabular-nums text-on-surface">
                {inr(kitPrice)}
              </span>
              {kitMrp > kitPrice ? (
                <span className="font-mono text-mono-sm text-on-surface-variant line-through">
                  {inr(kitMrp)}
                </span>
              ) : null}
            </div>
          </div>
          {savings > 0 ? (
            <div className="text-right">
              <span className="promo-chip">Save {inr(savings)}</span>
              {discountPct > 0 ? (
                <p className="mt-1 font-label text-[11px] text-promo">−{discountPct}% vs MRP</p>
              ) : null}
            </div>
          ) : null}
        </div>
        <p className="mt-3 font-label text-label-sm text-on-surface-variant">
          Apply <span className="font-semibold text-promo">{promoHint.split(" ")[0]}</span>{" "}
          {promoHint.slice(promoHint.indexOf(" ") + 1)}
        </p>
        <button
          type="button"
          disabled={anySoldOut}
          onClick={() => {
            products.forEach((product) => add(product, 1));
            show(`Added ${name} (${products.length} items) to bag`);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1600);
          }}
          className={`mt-4 w-full ${added ? "btn-dark" : "btn"}`}
        >
          {anySoldOut
            ? "One or more items sold out"
            : added
              ? "Kit added to bag ✓"
              : `Add ${products.length}-step kit · ${inr(kitPrice)}`}
        </button>
      </div>
    </article>
  );
}
