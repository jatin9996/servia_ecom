"use client";

import Link from "next/link";
import { ProductMedia } from "@/components/product/product-media";
import type { CardProduct } from "@/components/product/card";

/**
 * Legacy demo-slug routine quiz disabled until genuine approved routine mappings
 * are provided. Preserves ProductMedia reference for compatibility.
 */
export function RoutineQuiz({ products = [] }: { products?: CardProduct[] }) {
  const sample = products[0] ?? null;

  return (
    <div className="rounded-2xl border border-outline-variant bg-surface-lowest p-6 text-center sm:p-8">
      {sample ? (
        <div className="mx-auto mb-4 h-24 w-24 overflow-hidden rounded-md bg-surface-low">
          <ProductMedia
            src={sample.imageUrl}
            alt={sample.name}
            accent={sample.accent}
            mark={sample.mark}
            category={sample.category}
            fallbackSize={56}
            sizes="96px"
            paddingClassName="p-2"
          />
        </div>
      ) : null}
      <h2 className="font-title text-title-lg text-on-surface">
        Routine builder is being updated
      </h2>
      <p className="mx-auto mt-2 max-w-md font-body text-body-md text-on-surface-variant">
        Explore our published formulations and curated combos directly in the shop while we prepare
        updated routine guidance.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link href="/shop" className="btn">
          Browse shop
        </Link>
        <Link href="/bundles" className="btn-line">
          View combos
        </Link>
      </div>
    </div>
  );
}
