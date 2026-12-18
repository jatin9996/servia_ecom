"use client";

import { useState } from "react";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";

export function AddToBag({
  product,
  compact = false,
}: {
  product: Omit<BagItem, "qty">;
  compact?: boolean;
}) {
  const { add } = useCart();
  const { show } = useToast();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const [restockEmail, setRestockEmail] = useState("");
  const [restockNote, setRestockNote] = useState("");
  const [restockPending, setRestockPending] = useState(false);
  const soldOut = product.stock < 1;

  function triggerAdd(amount: number) {
    add(product, amount);
    show(`Added ${product.name} to cart`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  async function requestRestock(event: React.FormEvent) {
    event.preventDefault();
    setRestockPending(true);
    setRestockNote("");
    const res = await fetch("/api/restock", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: restockEmail, productName: product.name }),
    });
    setRestockPending(false);
    if (res.ok) {
      setRestockEmail("");
      setRestockNote("We will email you as soon as this batch is restocked.");
      show("Restock alert saved");
    } else {
      setRestockNote("Enter a valid email address.");
    }
  }

  if (compact) {
    return (
      <button
        type="button"
        className={`w-full transition-transform duration-state-change ${
          added ? "btn-dark scale-[0.98]" : "btn active:scale-[0.98]"
        }`}
        disabled={soldOut}
        onClick={() => triggerAdd(1)}
      >
        {soldOut ? "Currently unavailable" : added ? "Added to cart ✓" : "Add to cart"}
      </button>
    );
  }

  if (soldOut) {
    return (
      <div className="space-y-3">
        <button type="button" className="btn w-full" disabled>
          This product is currently sold out.
        </button>
        <form
          onSubmit={requestRestock}
          className="space-y-2 rounded-lg border border-outline-variant bg-surface-lowest p-3.5"
        >
          <p className="font-label text-label-sm text-on-surface">Notify me when restocked</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="email"
              required
              value={restockEmail}
              onChange={(event) => setRestockEmail(event.target.value)}
              placeholder="you@example.com"
              className="field min-w-0 flex-1"
            />
            <button
              type="submit"
              disabled={restockPending}
              className="btn-line w-full shrink-0 text-xs sm:w-auto"
            >
              {restockPending ? "Saving…" : "Notify me"}
            </button>
          </div>
          {restockNote ? (
            <p className="font-label text-label-sm text-success">{restockNote}</p>
          ) : null}
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="flex rounded border border-outline-variant bg-surface-lowest">
          <button
            type="button"
            className="px-3.5 py-3 text-on-surface transition-colors duration-state-change hover:bg-surface-low"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="grid w-10 place-items-center font-mono text-mono-md tabular-nums">
            {qty}
          </span>
          <button
            type="button"
            className="px-3.5 py-3 text-on-surface transition-colors duration-state-change hover:bg-surface-low"
            onClick={() => setQty((value) => Math.min(product.stock, value + 1))}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <button
          type="button"
          className={`flex-1 transition-transform duration-state-change ${
            added ? "btn-dark scale-[0.98]" : "btn active:scale-[0.98]"
          }`}
          onClick={() => triggerAdd(qty)}
        >
          {added ? "Added to cart ✓" : "Add to cart"}
        </button>
      </div>
      {product.stock > 0 && product.stock < 8 ? (
        <p className="font-label text-label-sm text-secondary">
          Only {product.stock} left in stock.
        </p>
      ) : null}
      {added ? (
        <p className="font-label text-label-sm text-success">
          Added to your cart — open the cart to review or checkout.
        </p>
      ) : null}
    </div>
  );
}
