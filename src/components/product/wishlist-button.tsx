"use client";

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

  return (
    <button
      type="button"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(productId);
        show(saved ? "Removed from saved formulas" : "Saved to your formulas");
      }}
      aria-label={saved ? "Remove from saved formulas" : "Save formula"}
      aria-pressed={saved}
      className={`inline-flex items-center gap-1.5 rounded-full border transition-colors duration-state-change ${
        label ? "px-3.5 py-2 font-label text-label-sm" : "h-8 w-8 justify-center"
      } ${
        saved
          ? "border-primary bg-primary text-primary-on"
          : "border-outline-variant bg-surface-lowest/90 text-on-surface hover:border-primary"
      }`}
    >
      <span
        className={`material-symbols-outlined !text-[16px] ${saved ? "" : ""}`}
        style={saved ? { fontVariationSettings: "'FILL' 1" } : undefined}
        aria-hidden="true"
      >
        favorite
      </span>
      {label ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
