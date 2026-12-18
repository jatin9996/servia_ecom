"use client";

import Link from "next/link";
import { useWishlist } from "@/components/product/wishlist-context";
import { ProductCard, type CardProduct } from "@/components/product/card";

export function SavedFormulas({ products }: { products: CardProduct[] }) {
  const { ids } = useWishlist();
  const saved = products.filter((product) => ids.includes(product.productId));

  return (
    <section id="saved">
      <div className="flex items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">SAVED ITEMS</span>
          <h2 className="mt-1 font-headline text-headline-md text-on-surface">
            Saved formulas ({saved.length})
          </h2>
        </div>
        <Link
          href="/shop"
          className="font-label text-label-sm text-primary underline underline-offset-4"
        >
          Explore range →
        </Link>
      </div>
      {saved.length === 0 ? (
        <div className="mt-4 rounded-xl border border-outline-variant bg-surface-low p-6 font-body text-body-md text-on-surface-variant">
          You haven&apos;t saved any formulas yet. Tap the heart icon on any product to keep it
          here.
        </div>
      ) : (
        <div className="mt-5 grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
