"use client";

import { useState } from "react";
import { useCart } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import type { Bundle } from "@/lib/types";

export function BundleAddToCart({ bundle }: { bundle: Bundle }) {
  const { add } = useCart();
  const { show } = useToast();
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const price = bundle.sellingPrice ?? bundle.price ?? 0;
  const maxQty = Math.max(0, bundle.availableQty);
  const purchasable = bundle.active && !bundle.archivedAt && maxQty > 0 && price > 0;

  function handleAdd() {
    if (!purchasable) return;
    add(
      {
        productId: `bundle:${bundle.id}`,
        bundleId: bundle.id,
        isBundle: true,
        slug: bundle.slug,
        name: bundle.name,
        concernLine: `${bundle.components.length} included items`,
        price,
        mrp: bundle.combinedMrp || price,
        accent: "#0b6e4f",
        mark: "KIT",
        size: bundle.whenToUse || "Combo",
        stock: maxQty,
        category: "Bundle",
        imageUrl: bundle.imageUrl,
      },
      qty,
    );
    show(`Added ${bundle.name} to cart`);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1600);
  }

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="inline-flex w-fit items-center rounded border border-outline-variant bg-surface-lowest">
        <button
          type="button"
          onClick={() => setQty((q) => Math.max(1, q - 1))}
          disabled={!purchasable || qty <= 1}
          className="px-3.5 py-3 text-on-surface transition-colors duration-state-change hover:bg-surface-low disabled:opacity-40"
          aria-label="Decrease quantity"
        >
          −
        </button>
        <span className="grid w-10 place-items-center font-mono text-mono-md tabular-nums">
          {qty}
        </span>
        <button
          type="button"
          onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
          disabled={!purchasable || qty >= maxQty}
          className="px-3.5 py-3 text-on-surface transition-colors duration-state-change hover:bg-surface-low disabled:opacity-40"
          aria-label="Increase quantity"
        >
          +
        </button>
      </div>
      <button
        type="button"
        onClick={handleAdd}
        disabled={!purchasable}
        className={`w-full flex-1 transition-transform duration-state-change disabled:cursor-not-allowed disabled:opacity-50 ${
          added ? "btn-dark scale-[0.98]" : "btn active:scale-[0.98]"
        }`}
      >
        {!purchasable
          ? "Out of stock"
          : added
            ? "Added to cart ✓"
            : "Add combo to bag"}
      </button>
    </div>
  );
}
