"use client";

import { useState } from "react";
import { useCart, type BagItem } from "@/components/cart/cart-context";

export function AddToBag({
  product,
  compact = false,
}: {
  product: Omit<BagItem, "qty">;
  compact?: boolean;
}) {
  const { add } = useCart();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  function triggerAdd(amount: number) {
    add(product, amount);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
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
          disabled={soldOut}
          onClick={() => triggerAdd(qty)}
        >
          {soldOut ? "Sold out" : added ? "Added to bag ✓" : "Add to bag"}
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
