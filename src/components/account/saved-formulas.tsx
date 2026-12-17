"use client";

import Link from "next/link";
import { useWishlist } from "@/components/product/wishlist-context";
import { ProductCard, type CardProduct } from "@/components/product/card";

export function SavedFormulas({ products }: { products: CardProduct[] }) {
  const { ids } = useWishlist();
  const saved = products.filter((product) => ids.includes(product.productId));

  return (
    <section id="saved" className="mt-12">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Saved items</p>
          <h2 className="mt-1 font-serif text-3xl text-ink">
            Saved formulas ({saved.length})
          </h2>
        </div>
        <Link href="/shop" className="text-sm font-medium text-clay underline underline-offset-4">
          Explore range →
        </Link>
      </div>
      {saved.length === 0 ? (
        <div className="mt-4 rounded-xl border border-line bg-ivory p-6 text-sm text-stone">
          You haven&apos;t saved any formulas yet. Tap the heart icon on any product to keep it here.
        </div>
      ) : (
        <div className="mt-5 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {saved.map((product) => (
            <ProductCard key={product.productId} product={product} />
          ))}
        </div>
      )}
    </section>
  );
}
