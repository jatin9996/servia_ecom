"use client";

import { useMemo, useState } from "react";
import { inr } from "@/lib/pricing";
import { AddToBag } from "@/components/product/add-to-bag";
import { StickyBuyBar } from "@/components/product/sticky-buy";
import { CouponHighlight } from "@/components/promo/coupon-highlight";
import type { BagItem } from "@/components/cart/cart-context";

import {
  pickDefaultVariant,
  resolveActiveVariants,
  resolveVariantPricing,
  type ProductVariantLike,
} from "@/lib/variants";

export type PdpVariant = ProductVariantLike;
export { pickDefaultVariant, resolveActiveVariants, resolveVariantPricing };

export function PdpPurchase({
  baseItem,
  variants,
  freeShippingThreshold,
  codEligible,
  offerTitle,
  offerCouponCode,
}: {
  baseItem: Omit<BagItem, "qty">;
  variants: PdpVariant[];
  freeShippingThreshold: number | null;
  codEligible: boolean;
  offerTitle?: string | null;
  offerCouponCode?: string | null;
}) {
  const activeVariants = useMemo(() => resolveActiveVariants(variants), [variants]);
  const [selectedId, setSelectedId] = useState<string | null>(
    () => pickDefaultVariant(activeVariants)?.id ?? null,
  );
  const selected = useMemo(
    () => activeVariants.find((v) => v.id === selectedId) ?? pickDefaultVariant(activeVariants),
    [activeVariants, selectedId],
  );

  const display = useMemo(
    () =>
      resolveVariantPricing(
        {
          price: baseItem.price,
          mrp: baseItem.mrp,
          size: baseItem.size,
          stock: baseItem.stock,
        },
        selected,
      ),
    [baseItem.price, baseItem.mrp, baseItem.size, baseItem.stock, selected],
  );

  const cartItem: Omit<BagItem, "qty"> = useMemo(
    () => ({
      ...baseItem,
      price: display.price,
      mrp: display.mrp,
      stock: display.stock,
      size: display.size,
      ...(selected
        ? {
            variantId: selected.id,
            variantName: selected.name,
          }
        : {}),
    }),
    [baseItem, display.price, display.mrp, display.size, display.stock, selected],
  );

  const allVariantsOutOfStock =
    activeVariants.length > 0 && activeVariants.every((v) => v.stock < 1);

  return (
    <>
      <div className="flex flex-col gap-0.5 border-b border-outline-variant/70 pb-3">
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            data-testid="pdp-price"
            className="font-mono text-[1.5rem] font-medium tabular-nums text-on-surface sm:text-headline-md"
          >
            {inr(display.price)}
          </span>
          {display.mrp > display.price ? (
            <>
              <span
                data-testid="pdp-mrp"
                className="font-mono text-mono-sm tabular-nums text-on-surface-variant line-through"
              >
                {inr(display.mrp)}
              </span>
              <span data-testid="pdp-discount" className="promo-chip">
                −{display.discountPct}%
              </span>
            </>
          ) : null}
        </div>
        <p className="font-label text-label-sm text-on-surface-variant">
          {display.mrp > display.price
            ? `Save ${inr(display.savings)} · Inclusive of all taxes (GST)`
            : "Inclusive of all taxes (GST)"}
          {display.size?.trim() ? ` · Net qty: ${display.size.trim()}` : ""}
        </p>
      </div>

      {activeVariants.length > 0 ? (
        <div className="space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-label text-label-sm font-medium text-on-surface">
              Select size
            </span>
            {selected ? (
              <span className="font-mono text-[11px] text-on-surface-variant">
                {selected.name}
                {selected.stock < 1 ? " · Out of stock" : selected.stock <= 5 ? ` · Only ${selected.stock} left` : ""}
              </span>
            ) : null}
          </div>
          <div
            role="radiogroup"
            aria-label="Select size"
            className="flex flex-wrap gap-2"
          >
            {activeVariants.map((variant, idx) => {
              const isSelected = selected?.id === variant.id;
              const oos = variant.stock < 1;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => setSelectedId(variant.id)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
                      e.preventDefault();
                      const next = activeVariants[(idx + 1) % activeVariants.length];
                      setSelectedId(next.id);
                    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
                      e.preventDefault();
                      const prev =
                        activeVariants[(idx - 1 + activeVariants.length) % activeVariants.length];
                      setSelectedId(prev.id);
                    }
                  }}
                  className={`max-w-full rounded-md border px-3 py-2 text-left font-label text-label-sm transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "border-primary bg-primary text-primary-on"
                      : oos
                        ? "border-outline-variant/70 bg-surface-low text-on-surface-variant line-through hover:border-outline"
                        : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
                  }`}
                >
                  <span className="break-words">{variant.name}</span>
                  {oos ? (
                    <span className="ml-1.5 font-mono text-[10px] opacity-80">
                      (Sold out)
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {allVariantsOutOfStock ? (
            <p className="font-label text-label-sm text-error">
              All sizes are currently out of stock.
            </p>
          ) : null}
        </div>
      ) : null}

      <div
        id="pdp-primary-purchase"
        className="rounded-md border border-outline-variant bg-surface-low p-4 shadow-card"
      >
        <AddToBag key={selected?.id ?? "base"} product={cartItem} />
        <div className="mt-3 flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">
          {freeShippingThreshold !== null ? (
            <p>
              {display.price >= freeShippingThreshold
                ? "Qualifies for free shipping across serviceable Indian pincodes."
                : `Free shipping on orders above ${inr(freeShippingThreshold)}.`}
            </p>
          ) : null}
          {codEligible ? (
            <p>Cash on Delivery eligibility is confirmed at checkout based on pincode.</p>
          ) : null}
        </div>
        {offerCouponCode ? (
          <p className="mt-3 flex flex-wrap items-center gap-2 font-label text-label-sm text-on-surface-variant">
            <span>{offerTitle}</span>
            <CouponHighlight code={offerCouponCode} />
          </p>
        ) : null}
      </div>

      <StickyBuyBar product={cartItem} />
    </>
  );
}
