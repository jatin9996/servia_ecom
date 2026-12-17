"use client";

import Link from "next/link";
import { inr, shippingFor, FREE_SHIPPING_AT } from "@/lib/pricing";
import { useCart } from "@/components/cart/cart-context";
import { Bottle } from "@/components/product/bottle";

export default function CartPage() {
  const { items, ready, setQty, remove, subtotal } = useCart();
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

  if (!ready) return <div className="page py-16 text-sm text-stone">Opening your bag…</div>;

  return (
    <div className="page py-12">
      <p className="eyebrow">Shopping bag</p>
      <h1 className="mt-2 font-serif text-5xl tracking-tight">Your bag</h1>
      {items.length === 0 ? (
        <div className="mt-8 rounded-xl border border-line bg-ivory p-10">
          <p className="font-serif text-3xl text-ink">Nothing in your bag yet.</p>
          <p className="mt-2 max-w-md text-sm text-stone">
            Explore our dermatologist-formulated range or take the 60-second quiz to find your routine.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/shop" className="btn">Shop all formulas</Link>
            <Link href="/routine" className="btn-line">Build your routine</Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-10 lg:grid-cols-[1.45fr_0.75fr]">
          <div className="space-y-4">
            <div className="rounded-lg border border-line bg-ivory p-4">
              <p className="text-sm font-medium text-ink">
                {remaining > 0
                  ? `Add ${inr(remaining)} more to unlock free express shipping`
                  : "Free express shipping unlocked on your order"}
              </p>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-line">
                <div
                  className="h-full rounded-full bg-clay transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>

            {strongActives.length >= 2 ? (
              <div className="rounded-lg border border-clay/30 bg-sand p-4 text-xs leading-relaxed text-ink">
                <p className="font-semibold text-clay">Dermatologist layering tip</p>
                <p className="mt-1 text-ink/85">
                  You have {strongActives.map((item) => item.name).join(" & ")} in your bag. Use them on alternate evenings to protect your skin barrier, and wear SPF 50 each morning.
                </p>
              </div>
            ) : null}

            {items.map((item) => (
              <div
                key={item.productId}
                className="grid grid-cols-[100px_1fr] gap-4 rounded-xl border border-line bg-paper p-4"
              >
                <Link
                  href={`/shop/${item.slug}`}
                  className="grid place-items-center rounded-lg bg-sand py-2"
                >
                  <Bottle accent={item.accent} mark={item.mark} size={104} category={item.category} />
                </Link>
                <div className="flex flex-col justify-between">
                  <div>
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <Link href={`/shop/${item.slug}`} className="font-serif text-2xl text-ink hover:text-clay">
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        className="text-xs text-stone underline hover:text-ink"
                        onClick={() => remove(item.productId)}
                      >
                        Remove
                      </button>
                    </div>
                    <p className="text-sm text-stone">{item.concernLine} · {item.size}</p>
                  </div>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="inline-flex items-center rounded-md border border-line bg-ivory">
                      <button
                        type="button"
                        className="px-3 py-1.5 text-ink hover:bg-sand"
                        onClick={() => setQty(item.productId, item.qty - 1)}
                        aria-label="Decrease quantity"
                      >
                        −
                      </button>
                      <span className="grid w-8 place-items-center text-sm font-medium">{item.qty}</span>
                      <button
                        type="button"
                        className="px-3 py-1.5 text-ink hover:bg-sand"
                        onClick={() => setQty(item.productId, item.qty + 1)}
                        aria-label="Increase quantity"
                      >
                        +
                      </button>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-semibold text-ink">{inr(item.price * item.qty)}</span>
                      {item.mrp > item.price ? (
                        <span className="ml-2 text-xs text-stone line-through">{inr(item.mrp * item.qty)}</span>
                      ) : null}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <aside className="h-fit rounded-xl border border-line bg-ivory p-6">
            <h2 className="font-serif text-2xl text-ink">Order summary</h2>
            <div className="mt-5 space-y-2.5 text-sm">
              <div className="flex justify-between">
                <span className="text-stone">Subtotal</span>
                <span className="font-medium">{inr(subtotal)}</span>
              </div>
              {savings > 0 ? (
                <div className="flex justify-between text-clay">
                  <span>MRP savings</span>
                  <span>−{inr(savings)}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-stone">Shipping</span>
                <span>{shipping ? inr(shipping) : "Free"}</span>
              </div>
              <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
                <span>Estimated total</span>
                <span>{inr(subtotal + shipping)}</span>
              </div>
            </div>
            <Link href="/checkout" className="btn mt-6 w-full">Proceed to checkout →</Link>
            <p className="mt-3 text-center text-xs text-stone">
              Coupon codes & Seravia Points apply at checkout.
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
