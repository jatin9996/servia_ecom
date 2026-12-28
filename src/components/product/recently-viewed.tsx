"use client";

import { useEffect, useState } from "react";
import { ProductCard, type CardProduct } from "@/components/product/card";

const KEY = "seravia-recent";

export function RecordViewed({ slug }: { slug: string }) {
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      const current = raw ? (JSON.parse(raw) as string[]) : [];
      const next = [slug, ...current.filter((item) => item !== slug)].slice(0, 8);
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }, [slug]);

  return null;
}

export function RecentlyViewed({
  products,
  excludeSlug,
}: {
  products: CardProduct[];
  excludeSlug?: string;
}) {
  const [slugs, setSlugs] = useState<string[]>([]);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) setSlugs(JSON.parse(raw) as string[]);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const bySlug = new Map(products.map((product) => [product.slug, product]));
  const items = slugs
    .filter((slug) => slug !== excludeSlug)
    .map((slug) => bySlug.get(slug))
    .filter((item): item is CardProduct => Boolean(item))
    .slice(0, 4);

  if (items.length === 0) return null;

  return (
    <section className="page border-t border-outline-variant py-section-md">
      <span className="font-mono text-mono-sm text-secondary">RECENTLY VIEWED</span>
      <h2 className="mt-2 font-headline text-headline-md text-on-surface">
        Pick up where you left off
      </h2>
      <div className="mt-7 grid grid-cols-2 items-stretch gap-x-3 gap-y-5 sm:gap-x-4 sm:gap-y-6 md:grid-cols-3 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.productId} product={product} />
        ))}
      </div>
    </section>
  );
}
