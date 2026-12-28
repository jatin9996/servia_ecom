"use client";

import Link from "next/link";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";

export function PairAddButton({
  product,
}: {
  product: Omit<BagItem, "qty"> & { hasVariants?: boolean };
}) {
  const { add } = useCart();
  const { show } = useToast();
  const soldOut = product.stock < 1;

  if (product.hasVariants) {
    return (
      <Link
        href={`/shop/${product.slug}`}
        className="inline-flex items-center justify-center rounded bg-primary px-gutter-md py-2.5 font-label text-label-lg text-primary-on transition-colors duration-state-change hover:bg-primary-container"
      >
        Select options
      </Link>
    );
  }

  return (
    <button
      type="button"
      disabled={soldOut}
      onClick={() => {
        add(product, 1);
        show(`Added ${product.name} to cart`);
      }}
      className="inline-flex items-center justify-center rounded bg-primary px-gutter-md py-2.5 font-label text-label-lg text-primary-on transition-colors duration-state-change hover:bg-primary-container disabled:cursor-not-allowed disabled:bg-on-surface-variant"
    >
      {soldOut ? "Currently unavailable" : "Add to cart"}
    </button>
  );
}
