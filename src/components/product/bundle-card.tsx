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
}: {
  name: string;
  tagline: string;
  whenToUse: string;
  products: CardProduct[];
}) {
  const { add } = useCart();
  const { show } = useToast();
  const [added, setAdded] = useState(false);

  const kitPrice = products.reduce((sum, item) => sum + item.price, 0);
  const kitMrp = products.reduce((sum, item) => sum + item.mrp, 0);
  const savings = Math.max(0, kitMrp - kitPrice);
  const anySoldOut = products.some((item) => item.stock < 1);
  const promoHint = kitPrice >= 999 ? "CLINIC200 (₹200 off)" : "WELCOME10 (10% off)";

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-line bg-paper p-6 transition hover:border-clay/50 hover:shadow-md">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-sage px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
            {whenToUse} Routine Kit
          </span>
          {savings > 0 ? (
            <span className="rounded-full bg-sand px-2.5 py-1 text-[11px] font-semibold text-clay">
              Save {inr(savings)} vs MRP
            </span>
          ) : null}
        </div>

        <div className="mt-5 flex items-end justify-center gap-3 rounded-xl bg-sand px-4 py-6">
          {products.map((product) => (
            <Link
              key={product.productId}
              href={`/shop/${product.slug}`}
              className="transition hover:-translate-y-1"
            >
              <Bottle
                accent={product.accent}
                mark={product.mark}
                size={150}
                title={product.name}
                category={product.category}
              />
            </Link>
          ))}
        </div>

        <h2 className="mt-5 font-serif text-3xl leading-tight text-ink">{name}</h2>
        <p className="mt-2 text-sm leading-relaxed text-stone">{tagline}</p>

        <ul className="mt-4 space-y-1.5 border-t border-line pt-4 text-xs text-ink/85">
          {products.map((product) => (
            <li key={product.productId} className="flex items-center justify-between">
              <Link href={`/shop/${product.slug}`} className="hover:text-clay hover:underline">
                • {product.name} ({product.size})
              </Link>
              <span className="text-stone">{inr(product.price)}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-line pt-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <span className="text-2xl font-semibold text-ink">{inr(kitPrice)}</span>
            {kitMrp > kitPrice ? (
              <span className="ml-2 text-xs text-stone line-through">{inr(kitMrp)}</span>
            ) : null}
          </div>
          <span className="text-[11px] font-medium text-sage">
            Apply {promoHint}
          </span>
        </div>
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
