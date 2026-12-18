"use client";

import { useState } from "react";
import { useWishlist } from "@/components/product/wishlist-context";
import { useToast } from "@/components/site/toast-context";

export function WishlistButton({
  productId,
  label = false,
}: {
  productId: string;
  label?: boolean;
}) {
  const { has, toggle } = useWishlist();
  const { show } = useToast();
  const saved = has(productId);
  const [pulse, setPulse] = useState(false);

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(productId);
        setPulse(true);
        window.setTimeout(() => setPulse(false), 320);
        show(saved ? "Removed from saved formulas" : "Saved to your formulas");
      }}
      aria-label={saved ? "Remove from saved formulas" : "Save formula"}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-all duration-state-change ${
        label ? "px-3.5 py-2 font-label text-label-sm" : "h-8 w-8 justify-center"
      } ${
        saved
          ? "border-primary bg-primary text-primary-on"
          : "border-outline-variant bg-surface-lowest/90 text-on-surface hover:border-primary"
      } ${pulse ? "scale-110" : "scale-100"}`}
    >
      <span
        className={`material-symbols-outlined !text-[16px] transition-transform duration-state-change ${
          pulse ? "scale-125" : "scale-100"
        }`}
        style={saved ? { fontVariationSettings: "'FILL' 1" } : undefined}
        aria-hidden="true"
      >
        favorite
      </span>
      {label ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
