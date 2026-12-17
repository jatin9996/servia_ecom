"use client";

import Link from "next/link";
import { inr, shippingFor, FREE_SHIPPING_AT } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { Bottle } from "@/components/product/bottle";
import type { CardProduct } from "@/components/product/card";

export function CartDrawer({ upsells = [] }: { upsells?: CardProduct[] }) {
  const { items, count, open, setOpen, add, setQty, remove, subtotal } = useCart();
  const { show } = useToast();
  const shipping = shippingFor(subtotal);
  const remaining = Math.max(0, FREE_SHIPPING_AT - subtotal);
  const progress = Math.min(100, Math.round((subtotal / FREE_SHIPPING_AT) * 100));
  const savings = items.reduce(
    (sum, item) => sum + Math.max(0, item.mrp - item.price) * item.qty,
    0
  );
  const strongActives = items.filter((item) =>
    ["retinol-0-3", "aha-bha-toner", "salicylic-acid-2"].includes(item.slug)
  );
  const hasConflict = strongActives.length >= 2;
  const suggestions = upsells
    .filter((u) => !items.some((item) => item.productId === u.productId) && u.stock > 0)
    .slice(0, 2);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50">
      <button
        className="absolute inset-0 bg-ink/45 backdrop-blur-[1px]"
        aria-label="Close bag"
        onClick={() => setOpen(false)}
      />
      <aside className="absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper shadow-sheet">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div className="flex items-center gap-2.5">
            <h2 className="font-serif text-2xl text-ink">Your bag</h2>
            <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-medium text-sage">
              {count} {count === 1 ? "item" : "items"}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="rounded-md px-2 py-1 text-sm text-stone transition hover:bg-sand hover:text-ink"
          >
            Close ✕
          </button>
        </div>

        {items.length > 0 ? (
          <div className="border-b border-line bg-ivory px-5 py-3">
            <p className="text-xs font-medium text-ink">
              {remaining > 0
                ? `Add ${inr(remaining)} more for free express shipping`
                : "Free express shipping unlocked"}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
              <div
                className="h-full rounded-full bg-clay transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        ) : null}

        <div className="flex-1 space-y-4 overflow-auto px-5 py-5">
          {items.length === 0 ? (
            <div className="pt-8">
              <p className="font-serif text-3xl text-ink">Your bag is empty.</p>
              <p className="mt-3 text-sm leading-relaxed text-stone">
                Start with a targeted active for your concern, or build a 4-step routine tailored to your weather.
              </p>
              <div className="mt-6 grid gap-2.5">
                <Link href="/shop" onClick={() => setOpen(false)} className="btn w-full">
                  Shop all formulas
                </Link>
                <Link href="/routine" onClick={() => setOpen(false)} className="btn-line w-full">
                  Take the 60s routine quiz
                </Link>
              </div>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.productId}
                className="grid grid-cols-[76px_1fr] gap-3.5 rounded-lg border border-line bg-ivory p-3"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  onClick={() => setOpen(false)}
                  className="grid place-items-center rounded-md bg-sand py-2"
                >
                  <Bottle accent={item.accent} mark={item.mark} size={86} category={item.category} />
                </Link>
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="text-sm font-medium leading-snug text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        className="text-[11px] text-stone hover:text-ink"
                        onClick={() => remove(item.productId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="mt-0.5 text-xs text-stone">{item.size}</p>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-md border border-line bg-paper">
                      <button
                        type="button"
                        className="px-2.5 py-1 text-sm text-ink transition hover:bg-sand"
                        onClick={() => setQty(item.productId, item.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="grid w-7 place-items-center text-xs font-medium">{item.qty}</span>
                      <button
                        type="button"
                        className="px-2.5 py-1 text-sm text-ink transition hover:bg-sand"
                        onClick={() => setQty(item.productId, item.qty + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-medium text-ink">{inr(item.price * item.qty)}</span>
                      {item.mrp > item.price ? (
                        <span className="ml-1.5 text-xs text-stone line-through">
                          {inr(item.mrp * item.qty)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          {hasConflict ? (
            <div className="rounded-lg border border-clay/30 bg-sand p-3 text-xs leading-relaxed text-ink">
              <p className="font-semibold text-clay">Dermatologist layering tip</p>
              <p className="mt-1 text-ink/85">
                You have {strongActives.map((item) => item.name).join(" & ")} in your bag. Alternate strong actives on different nights and wear SPF 50 every morning.
              </p>
            </div>
          ) : null}

          {items.length > 0 && suggestions.length > 0 ? (
            <div className="border-t border-line pt-4">
              <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
                Complete your routine
              </p>
              <div className="mt-2.5 space-y-2">
                {suggestions.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 rounded-lg border border-line bg-paper p-2.5"
                  >
                    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-md bg-sand">
                      <Bottle
                        accent={item.accent}
                        mark={item.mark}
                        size={36}
                        category={item.category}
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <Link
                        href={`/shop/${item.slug}`}
                        onClick={() => setOpen(false)}
                        className="block truncate text-xs font-medium text-ink hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-[11px] text-stone">{inr(item.price)} · {item.size}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        add(item, 1);
                        show(`Added ${item.name} to bag`);
                      }}
                      className="rounded-md border border-clay px-2.5 py-1 text-xs font-medium text-clay transition hover:bg-clay hover:text-ivory"
                    >
                      + Add
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        {items.length > 0 ? (
          <div className="border-t border-line bg-ivory px-5 py-5">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone">Subtotal</span>
                <span className="font-medium text-ink">{inr(subtotal)}</span>
              </div>
              {savings > 0 ? (
                <div className="flex justify-between text-xs text-clay">
                  <span>You save on MRP</span>
                  <span>−{inr(savings)}</span>
                </div>
              ) : null}
              <div className="flex justify-between text-stone">
                <span>Shipping</span>
                <span>{shipping === 0 ? "Free" : inr(shipping)}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-medium text-ink">
                <span>Estimated total</span>
                <span>{inr(subtotal + shipping)}</span>
              </div>
            </div>
            <div className="mt-4 grid gap-2">
              <Link href="/checkout" onClick={() => setOpen(false)} className="btn w-full">
                Proceed to checkout →
              </Link>
              <Link href="/cart" onClick={() => setOpen(false)} className="btn-line w-full py-2 text-xs">
                View full bag
              </Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
