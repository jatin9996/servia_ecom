"use client";

import { useState } from "react";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";

export function StickyBuyBar({ product }: { product: Omit<BagItem, "qty"> }) {
  const { add } = useCart();
  const [added, setAdded] = useState(false);
  const soldOut = product.stock < 1;

  return (
    <div className="fixed inset-x-0 bottom-0 z-30 animate-[seravia-hero-rise_0.45s_cubic-bezier(0.22,1,0.36,1)_both] border-t border-outline-variant bg-surface-lowest/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 shadow-sheet backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-page items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate font-title text-title-md text-on-surface">{product.name}</p>
          <p className="font-mono text-mono-sm tabular-nums text-primary">
            {inr(product.price)}{" "}
            <span className="font-label text-label-sm text-on-surface-variant">
              · {product.size}
            </span>
          </p>
        </div>
        <button
          type="button"
          disabled={soldOut}
          className={`shrink-0 px-4 py-2.5 text-xs transition-transform duration-state-change sm:px-5 ${
            added ? "btn-dark scale-[0.98]" : "btn active:scale-[0.98]"
          }`}
          onClick={() => {
            add(product, 1);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1500);
          }}
        >
          {soldOut ? "Unavailable" : added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
    </div>
  );
}
