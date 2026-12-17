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
      className={`inline-flex items-center gap-1.5 rounded-full border transition ${
        label ? "px-3.5 py-2 text-xs font-medium" : "h-8 w-8 justify-center"
      } ${
        saved
          ? "border-clay bg-clay text-ivory"
          : "border-line bg-paper/90 text-ink hover:border-ink"
      }`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill={saved ? "currentColor" : "none"}
        stroke="currentColor"
        strokeWidth="1.9"
        aria-hidden="true"
      >
        <path
          d="M12 20.5s-7.5-4.8-9.3-9.2C1.4 8 3.6 4.5 7.2 4.5c2 0 3.7 1 4.8 2.6 1.1-1.6 2.8-2.6 4.8-2.6 3.6 0 5.8 3.5 4.5 6.8-1.8 4.4-9.3 9.2-9.3 9.2z"
          strokeLinejoin="round"
        />
      </svg>
      {label ? <span>{saved ? "Saved" : "Save"}</span> : null}
    </button>
  );
}
