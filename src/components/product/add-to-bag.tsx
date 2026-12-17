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
    show(`Added ${product.name} to bag`);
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
        className={`w-full ${added ? "btn-dark" : "btn"}`}
        disabled={soldOut}
        onClick={() => triggerAdd(1)}
      >
        {soldOut ? "Sold out" : added ? "Added to bag ✓" : "Add to bag"}
      </button>
    );
  }

  if (soldOut) {
    return (
      <div className="space-y-3">
        <button type="button" className="btn w-full" disabled>
          Currently out of stock
        </button>
        <form onSubmit={requestRestock} className="space-y-2 rounded-lg border border-line bg-paper p-3.5">
          <p className="text-xs font-medium text-ink">Notify me when restocked</p>
          <div className="flex gap-2">
            <input
              type="email"
              required
              value={restockEmail}
              onChange={(event) => setRestockEmail(event.target.value)}
              placeholder="you@example.com"
              className="field"
            />
            <button type="submit" disabled={restockPending} className="btn-line shrink-0 text-xs">
              {restockPending ? "Saving…" : "Notify me"}
            </button>
          </div>
          {restockNote ? <p className="text-xs font-medium text-sage">{restockNote}</p> : null}
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-3">
        <div className="flex rounded-md border border-line bg-paper">
          <button
            type="button"
            className="px-3.5 py-3 text-ink transition hover:bg-sand"
            onClick={() => setQty((value) => Math.max(1, value - 1))}
            aria-label="Decrease quantity"
          >
            −
          </button>
          <span className="grid w-10 place-items-center text-sm font-medium">{qty}</span>
          <button
            type="button"
            className="px-3.5 py-3 text-ink transition hover:bg-sand"
            onClick={() => setQty((value) => Math.min(product.stock, value + 1))}
            aria-label="Increase quantity"
          >
            +
          </button>
        </div>
        <button
          type="button"
          className={`flex-1 ${added ? "btn-dark" : "btn"}`}
          onClick={() => triggerAdd(qty)}
        >
          {added ? "Added to bag ✓" : "Add to bag"}
        </button>
      </div>
      {product.stock > 0 && product.stock < 8 ? (
        <p className="text-xs font-medium text-clay">
          Low batch stock: only {product.stock} units remaining.
        </p>
      ) : null}
      {added ? (
        <p className="text-xs font-medium text-moss">
          Added to your bag — open the bag drawer to review or checkout.
        </p>
      ) : null}
    </div>
  );
}
