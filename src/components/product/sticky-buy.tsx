"use client";

import { useState } from "react";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";

export function StickyBuyBar({ product }: { product: Omit<BagItem, "qty"> }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 py-3 shadow-sheet backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-page items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-ink">{product.name}</p>
          <p className="text-xs font-semibold text-clay">
            {inr(product.price)}{" "}
            <span className="font-normal text-stone">· {product.size}</span>
          </p>
        </div>
        <button
          type="button"
          disabled={soldOut}
          className={`shrink-0 px-5 py-2.5 text-xs ${added ? "btn-dark" : "btn"}`}
          onClick={() => {
            add(product, 1);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1500);
          }}
        >
          {soldOut ? "Sold out" : added ? "Added ✓" : "Add to bag"}
        </button>
      </div>
    </div>
  );
}
