"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { inr, shippingFor, FREE_SHIPPING_AT, SHIPPING_FEE } from "@/lib/pricing";
import { useCart, bagLineKey } from "@/components/cart/cart-context";
import { useStoreSettings } from "@/components/site/store-settings-context";
import { useToast } from "@/components/site/toast-context";
import { ProductMedia } from "@/components/product/product-media";
import type { CardProduct } from "@/components/product/card";

export function CartDrawer({ upsells = [] }: { upsells?: CardProduct[] }) {
  const { items, count, open, setOpen, add, setQty, remove, subtotal } = useCart();
  const settings = useStoreSettings();
  const freeAt = settings?.effectiveFreeShippingThreshold ?? FREE_SHIPPING_AT;
  const flatFee = settings?.effectiveFlatShippingFee ?? SHIPPING_FEE;
  const { show } = useToast();
  const [mounted, setMounted] = useState(open);
  const [entered, setEntered] = useState(false);
  const shipping = shippingFor(subtotal, freeAt, flatFee);
  const remaining = Math.max(0, freeAt - subtotal);
  const progress = freeAt > 0 ? Math.min(100, Math.round((subtotal / freeAt) * 100)) : 100;
  const savings = items.reduce(
    (sum, item) => sum + Math.max(0, item.mrp - item.price) * item.qty,
    0
  );
  const strongActives: typeof items = [];
  const hasConflict = strongActives.length >= 2;
  const suggestions = upsells
    .filter((u) => !items.some((item) => item.productId === u.productId) && u.stock > 0)
    .slice(0, 2);

  useEffect(() => {
    if (open) {
      setMounted(true);
      const id = window.requestAnimationFrame(() => setEntered(true));
      return () => window.cancelAnimationFrame(id);
    }
    setEntered(false);
    const timer = window.setTimeout(() => setMounted(false), 260);
    return () => window.clearTimeout(timer);
  }, [open]);

  if (!mounted) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        className={`absolute inset-0 bg-on-surface/40 backdrop-blur-[1px] transition-opacity duration-surface-enter ease-surface-enter ${
          entered ? "opacity-100" : "opacity-0"
        }`}
        aria-label="Close bag"
        onClick={() => setOpen(false)}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col border-l border-outline-variant bg-surface-lowest text-on-surface shadow-sheet transition-transform duration-surface-enter ease-surface-enter ${
          entered ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <header className="flex items-start justify-between gap-3 border-b border-outline-variant px-4 py-gutter-md sm:items-center sm:px-gutter-lg">
          <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2 sm:gap-gutter-sm">
            <h2
              id="cart-drawer-title"
              className="font-title text-title-md text-on-surface sm:text-title-lg"
            >
              Your cart
            </h2>
            <span className="font-mono text-mono-sm tabular-nums text-secondary">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close cart"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-surface-low text-on-surface transition-colors duration-state-change hover:bg-surface-container"
          >
            <span className="material-symbols-outlined text-title-lg" aria-hidden="true">
              close
            </span>
          </button>
        </header>

        {items.length > 0 ? (
          <div className="flex flex-col gap-gutter-xs border-b border-outline-variant bg-surface-low px-gutter-lg py-gutter-md">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-sm">
              <p className="min-w-0 flex-1 font-label text-label-sm text-on-surface">
                {remaining > 0
                  ? `Add ${inr(remaining)} more for free shipping`
                  : "Free shipping unlocked"}
              </p>
              <span className="shrink-0 font-mono text-mono-sm tabular-nums text-secondary">
                {inr(subtotal)} / {inr(freeAt)}
              </span>
            </div>
            <div
              className="seravia-pipette"
              role="progressbar"
              aria-valuenow={progress}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progress toward free shipping"
            >
              <span style={{ width: `${progress}%` }} />
            </div>
          </div>
        ) : null}

        <div className="flex flex-1 flex-col gap-gutter-lg overflow-y-auto px-gutter-lg py-gutter-lg">
          {items.length === 0 ? (
            <div className="pt-8">
              <p className="font-headline text-headline-md text-on-surface">
                Your cart deserves something special.
              </p>
              <p className="mt-3 font-body text-body-md text-on-surface-variant">
                Explore our collection and find something for your skincare routine.
              </p>
              <div className="mt-6 grid gap-2.5">
                <Link href="/shop" onClick={() => setOpen(false)} className="btn w-full">
                  Explore all products
                </Link>
                <Link href="/routine" onClick={() => setOpen(false)} className="btn-line w-full">
                  Build your skincare routine
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-gutter-md">
              {items.map((item, index) => {
                const lineKey = bagLineKey(item);
                return (
                <div
                  key={lineKey}
                  className="grid grid-cols-[28px_76px_1fr] gap-3 border-b border-outline-variant/70 pb-gutter-md last:border-b-0 last:pb-0"
                >
                  <span className="pt-2 font-mono text-mono-sm tabular-nums text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <Link
                    href={`/shop/${item.slug}`}
                    onClick={() => setOpen(false)}
                    className="relative h-[92px] w-[76px] overflow-hidden rounded-md bg-surface-container"
                  >
                    <ProductMedia
                      src={item.imageUrl}
                      alt={item.name}
                      accent={item.accent}
                      mark={item.mark}
                      category={item.category}
                      fallbackSize={64}
                      sizes="76px"
                      paddingClassName="p-1.5"
                    />
                  </Link>
                  <div className="flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/shop/${item.slug}`}
                          onClick={() => setOpen(false)}
                          className="font-title text-title-md leading-snug text-on-surface hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          className="font-label text-label-sm text-on-surface-variant hover:text-on-surface"
                          onClick={() => remove(lineKey)}
                          aria-label={`Remove ${item.name}${item.variantName ? ` (${item.variantName})` : ""}`}
                        >
                          Remove
                        </button>
                      </div>
                      <p className="mt-0.5 font-mono text-mono-sm text-on-surface-variant">
                        {item.variantName ? `${item.variantName} · ${item.size}` : item.size}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center rounded border border-outline-variant bg-surface-lowest">
                        <button
                          type="button"
                          className="px-2.5 py-1 text-sm text-on-surface transition-colors duration-state-change hover:bg-surface-low"
                          onClick={() => setQty(lineKey, item.qty - 1)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="grid w-7 place-items-center font-mono text-mono-sm tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          type="button"
                          className="px-2.5 py-1 text-sm text-on-surface transition-colors duration-state-change hover:bg-surface-low"
                          onClick={() => setQty(lineKey, item.qty + 1)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>
                      <div className="text-right">
                        <span className="font-mono text-mono-md tabular-nums text-on-surface">
                          {inr(item.price * item.qty)}
                        </span>
                        {item.mrp > item.price ? (
                          <span className="ml-1.5 font-mono text-mono-sm text-on-surface-variant line-through">
                            {inr(item.mrp * item.qty)}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>
                );
              })}
            </div>
          )}

          {hasConflict ? (
            <div className="rounded-lg border border-primary/30 bg-surface-low p-3 font-body text-label-sm leading-relaxed text-on-surface">
              <p className="font-title text-label-sm text-primary">Dermatologist layering tip</p>
              <p className="mt-1 text-on-surface/85">
                You have {strongActives.map((item) => item.name).join(" & ")} in your bag. Alternate
                strong actives on different nights and wear SPF 50 every morning.
              </p>
            </div>
          ) : null}

          {items.length > 0 && suggestions.length > 0 ? (
            <div className="flex flex-col gap-gutter-sm rounded-xl border border-outline-variant bg-surface-low p-gutter-md">
              <div className="flex items-center justify-between">
                <span className="font-mono text-mono-sm text-secondary">
                  COMPLETE YOUR ROUTINE
                </span>
                <span className="font-label text-label-sm text-on-surface-variant">Suggested</span>
              </div>
              {suggestions.map((item) => (
                <div
                  key={item.productId}
                  className="flex flex-wrap items-center gap-3 sm:flex-nowrap sm:gap-gutter-md"
                >
                  <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-surface-container">
                    <ProductMedia
                      src={item.imageUrl}
                      alt={item.name}
                      accent={item.accent}
                      mark={item.mark}
                      category={item.category}
                      fallbackSize={32}
                      sizes="48px"
                      paddingClassName="p-1"
                    />
                  </div>
                  <div className="min-w-0 flex-1 basis-[min(100%,12rem)]">
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="block truncate font-title text-title-md text-on-surface hover:underline"
                    >
                      {item.name}
                    </Link>
                    <p className="font-mono text-mono-sm tabular-nums text-on-surface-variant">
                      {item.size} · {inr(item.price)}
                    </p>
                  </div>
                  {item.hasVariants ? (
                    <Link
                      href={`/shop/${item.slug}`}
                      onClick={() => setOpen(false)}
                      className="inline-flex w-full items-center justify-center rounded border border-outline-variant bg-surface-lowest px-gutter-md py-2 font-label text-label-sm text-primary transition-colors duration-state-change hover:border-primary sm:w-auto sm:text-label-lg"
                    >
                      Select options
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        add(item, 1);
                        show(`Added ${item.name} to bag`);
                      }}
                      className="inline-flex w-full items-center justify-center rounded border border-outline-variant bg-surface-lowest px-gutter-md py-2 font-label text-label-sm text-primary transition-colors duration-state-change hover:border-primary sm:w-auto sm:text-label-lg"
                    >
                      + Add
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : null}
        </div>

        {items.length > 0 ? (
          <footer className="flex flex-col gap-gutter-md border-t border-outline-variant bg-surface-low p-gutter-lg">
            <div className="flex flex-col gap-gutter-xs">
              {savings > 0 ? (
                <div className="flex items-center justify-between font-body text-body-md text-primary">
                  <span>You save on MRP</span>
                  <span className="font-mono text-mono-sm tabular-nums">−{inr(savings)}</span>
                </div>
              ) : null}
              <div className="flex items-center justify-between font-body text-body-md text-on-surface-variant">
                <span>Clinical shipping</span>
                <span className="font-mono text-mono-sm tabular-nums text-primary">
                  {shipping === 0 ? "FREE" : inr(shipping)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="font-title text-title-md text-on-surface">Subtotal</span>
                <span className="font-mono text-headline-md tabular-nums text-on-surface">
                  {inr(subtotal)}
                </span>
              </div>
            </div>
            <Link
              href="/checkout"
              onClick={() => setOpen(false)}
              className="btn w-full py-3.5"
            >
              Proceed to checkout — {inr(subtotal + shipping)}
            </Link>
            <Link
              href="/shop"
              onClick={() => setOpen(false)}
              className="text-center font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
            >
              Continue browsing formulations
            </Link>
          </footer>
        ) : null}
      </aside>
    </div>
  );
}
