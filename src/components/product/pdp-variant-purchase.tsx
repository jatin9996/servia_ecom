"use client";

import { useState } from "react";
import { inr } from "@/lib/pricing";
import { AddToBag } from "@/components/product/add-to-bag";
import { StickyBuyBar } from "@/components/product/sticky-buy";
import { CouponHighlight } from "@/components/promo/coupon-highlight";
import type { BagItem } from "@/components/cart/cart-context";
import {
  activeProductVariants,
  defaultVariantFor,
  resolveVariantDisplay,
  type ProductVariantLite,
} from "@/lib/variant-utils";

export function PdpVariantPurchase({
  baseProduct,
  variants,
  freeShippingThreshold,
  codEligible,
  offerTitle,
  offerCouponCode,
}: {
  baseProduct: Omit<BagItem, "qty">;
  variants?: ProductVariantLite[] | null;
  freeShippingThreshold: number | null;
  codEligible: boolean;
  offerTitle?: string | null;
  offerCouponCode?: string | null;
}) {
  const activeVariants = activeProductVariants(variants);
  const [selectedId, setSelectedId] = useState<string>(
    () => defaultVariantFor(activeVariants)?.id ?? "",
  );
  const selectedVariant =
    activeVariants.find((v) => v.id === selectedId) ??
    defaultVariantFor(activeVariants);

  const resolved = resolveVariantDisplay(
    {
      price: baseProduct.price,
      mrp: baseProduct.mrp,
      size: baseProduct.size,
      stock: baseProduct.stock,
    },
    selectedVariant,
  );

  const effectiveBagItem: Omit<BagItem, "qty"> = {
    ...baseProduct,
    variantId: resolved.variantId,
    variantName: resolved.variantName,
    price: resolved.price,
    mrp: resolved.mrp,
    size: resolved.size,
    stock: resolved.stock,
  };

  return (
    <>
      {/* Single Consolidated Pricing Block */}
      <div className="flex flex-col gap-0.5 border-b border-outline-variant/70 pb-3">
        <div className="flex flex-wrap items-baseline gap-2">
          <span
            data-pdp-price=""
            className="font-mono text-[1.5rem] font-medium tabular-nums text-on-surface sm:text-headline-md"
          >
            {inr(resolved.price)}
          </span>
          {resolved.mrp > resolved.price ? (
            <>
              <span
                data-pdp-mrp=""
                className="font-mono text-mono-sm tabular-nums text-on-surface-variant line-through"
              >
                {inr(resolved.mrp)}
              </span>
              <span data-pdp-discount="" className="promo-chip">
                −{resolved.discountPct}%
              </span>
            </>
          ) : null}
        </div>
        <p className="font-label text-label-sm text-on-surface-variant">
          {resolved.mrp > resolved.price
            ? `Save ${inr(resolved.savings)} · Inclusive of all taxes (GST)`
            : "Inclusive of all taxes (GST)"}
          {resolved.size?.trim() ? ` · Net qty: ${resolved.size.trim()}` : ""}
        </p>
      </div>

      {/* Minimal dynamic variant selector — rendered only when active variants exist */}
      {activeVariants.length > 0 ? (
        <fieldset className="flex flex-col gap-2">
          <legend className="font-label text-label-sm text-on-surface-variant">
            Select size
            {selectedVariant ? (
              <span className="ml-1.5 font-medium text-on-surface">
                — {selectedVariant.name}
              </span>
            ) : null}
          </legend>
          <div
            role="radiogroup"
            aria-label="Select size"
            className="flex flex-wrap gap-2"
          >
            {activeVariants.map((variant) => {
              const isSelected = selectedVariant?.id === variant.id;
              const isOos = variant.stock < 1;
              return (
                <button
                  key={variant.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  data-variant-id={variant.id}
                  data-variant-oos={isOos ? "true" : "false"}
                  onClick={() => setSelectedId(variant.id)}
                  className={`inline-flex max-w-full flex-col items-start rounded-md border px-3 py-2 text-left transition-colors duration-state-change focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                    isSelected
                      ? "border-primary bg-primary text-primary-on"
                      : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
                  } ${isOos ? "opacity-60" : ""}`}
                >
                  <span className="break-words font-label text-label-sm font-medium leading-tight">
                    {variant.size?.trim() || variant.name}
                  </span>
                  <span
                    className={`mt-0.5 font-mono text-[10px] tabular-nums ${
                      isSelected ? "text-primary-on/85" : "text-on-surface-variant"
                    }`}
                  >
                    {isOos
                      ? "Out of stock"
                      : inr(
                          typeof variant.price === "number" && variant.price > 0
                            ? variant.price
                            : baseProduct.price,
                        )}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>
      ) : null}

      <div
        id="pdp-primary-purchase"
        className="rounded-md border border-outline-variant bg-surface-low p-4 shadow-card"
      >
        <AddToBag key={resolved.variantId ?? "base"} product={effectiveBagItem} />
        <div className="mt-3 flex flex-col gap-1 font-label text-label-sm text-on-surface-variant">
          {freeShippingThreshold !== null ? (
            <p>
              {resolved.price >= freeShippingThreshold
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

      <StickyBuyBar product={effectiveBagItem} />
    </>
  );
}
