"use client";

import Link from "next/link";
import { inr, shippingFor, FREE_SHIPPING_AT, SHIPPING_FEE } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { useStoreSettings } from "@/components/site/store-settings-context";
import { ProductMedia } from "@/components/product/product-media";
import { cartLineKey } from "@/lib/variant-utils";

export default function CartPage() {
  const { items, ready, setQty, remove, subtotal } = useCart();
  const settings = useStoreSettings();
  const freeAt = settings?.effectiveFreeShippingThreshold ?? FREE_SHIPPING_AT;
  const flatFee = settings?.effectiveFlatShippingFee ?? SHIPPING_FEE;
  const shipping = shippingFor(subtotal, freeAt, flatFee);
  const remaining = Math.max(0, freeAt - subtotal);
  const progress = freeAt > 0 ? Math.min(100, Math.round((subtotal / freeAt) * 100)) : 100;
  const savings = items.reduce(
    (sum, item) => sum + Math.max(0, item.mrp - item.price) * item.qty,
    0
  );
  const strongActives: typeof items = [];

  if (!ready) {
    return (
      <div className="page py-16 font-body text-body-md text-on-surface-variant">
        Preparing your Seravia experience…
      </div>
    );
  }

  return (
    <div className="page py-gutter-xl">
      <span className="section-kicker">Your cart</span>
      <h1 className="section-title">
        You&apos;re one step away.
      </h1>

      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
          <p className="font-headline text-headline-md text-on-surface">
            Your cart deserves something special.
          </p>
          <p className="mt-2 max-w-md font-body text-body-md text-on-surface-variant">
            Explore our collection and find something for your skincare routine.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn">
              Explore all products
            </Link>
            <Link href="/routine" className="btn-line">
              Build your skincare routine
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-gutter-xl lg:grid-cols-12">
          <div className="flex flex-col gap-gutter-md lg:col-span-7">
            <div className="rounded-lg border border-outline-variant bg-surface-low p-gutter-md">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-sm">
                <p className="min-w-0 flex-1 font-label text-label-sm text-on-surface">
                  {remaining > 0
                    ? `Add ${inr(remaining)} more to unlock free shipping`
                    : "Free shipping unlocked on your order"}
                </p>
                <span className="shrink-0 font-mono text-mono-sm tabular-nums text-secondary">
                  {inr(subtotal)} / {inr(freeAt)}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-high">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-state-change"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {strongActives.length >= 2 ? (
              <div className="rounded-lg border border-primary/30 bg-surface-low p-gutter-md font-body text-label-sm leading-relaxed text-on-surface">
                <p className="font-title text-label-sm text-primary">Dermatologist layering tip</p>
                <p className="mt-1 text-on-surface/85">
                  You have {strongActives.map((item) => item.name).join(" & ")} in your bag. Use them
                  on alternate evenings to protect your skin barrier, and wear SPF 50 each morning.
                </p>
              </div>
            ) : null}

            {items.map((item) => {
              const lineKey = cartLineKey(item);
              return (
              <div
                key={lineKey}
                className="grid grid-cols-[72px_1fr] gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-3 sm:grid-cols-[100px_1fr] sm:gap-4 sm:p-4"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="relative aspect-[4/5] w-full overflow-hidden rounded-lg bg-surface-low"
                >
                  <ProductMedia
                    src={item.imageUrl}
                    alt={item.name}
                    accent={item.accent}
                    mark={item.mark}
                    category={item.category}
                    fallbackSize={72}
                    sizes="100px"
                    paddingClassName="p-2"
                  />
                </Link>
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link
                        href={`/shop/${item.slug}`}
                        className="font-title text-title-lg text-on-surface hover:text-primary"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        className="font-label text-label-sm text-on-surface-variant underline hover:text-on-surface"
                        onClick={() => remove(lineKey)}
                        aria-label={`Remove ${item.name}${item.variantName ? ` (${item.variantName})` : ""}`}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="font-mono text-mono-sm text-on-surface-variant">
                      {item.variantName ? `${item.variantName} · ` : ""}{item.concernLine} · {item.size}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded border border-outline-variant bg-surface-low">
                      <button
                        type="button"
                        className="px-3 py-1.5 text-on-surface hover:bg-surface-container"
                        onClick={() => setQty(lineKey, item.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="grid w-8 place-items-center font-mono text-mono-sm tabular-nums">
                        {item.qty}
                      </span>
                      <button
                        type="button"
                        className="px-3 py-1.5 text-on-surface hover:bg-surface-container"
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
                        <span className="ml-2 font-mono text-mono-sm text-on-surface-variant line-through">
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

          <aside className="h-fit rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-xl lg:sticky lg:top-36 lg:col-span-5">
            <h2 className="font-title text-title-lg text-on-surface">Order summary</h2>
            <div className="mt-5 space-y-2.5 font-body text-body-md">
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Subtotal</span>
                <span className="font-mono text-mono-md tabular-nums">{inr(subtotal)}</span>
              </div>
              {savings > 0 ? (
                <div className="flex justify-between text-promo">
                  <span>MRP savings</span>
                  <span className="font-mono text-mono-sm tabular-nums">−{inr(savings)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-on-surface-variant">Shipping</span>
                <span className="font-mono text-mono-md tabular-nums">
                  {shipping ? inr(shipping) : "FREE"}
                </span>
              </div>
              <div className="flex justify-between border-t border-outline-variant pt-3 font-title text-title-md text-on-surface">
                <span>Estimated total</span>
                <span className="font-mono text-headline-md tabular-nums">
                  {inr(subtotal + shipping)}
                </span>
              </div>
            </div>
            <Link href="/checkout" className="btn mt-6 w-full py-3.5">
              Proceed to checkout →
            </Link>
            <p className="mt-3 text-center font-label text-label-sm text-on-surface-variant">
              Promo codes and Seravia Points apply at checkout.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
