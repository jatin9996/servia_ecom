"use client";

import Link from "next/link";

/**
 * Legacy demo-slug layering guide disabled until genuine product routine guidance
 * is supplied and approved.
 */
export function LayeringGuide() {
  return (
    <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl text-center">
      <span className="font-mono text-mono-sm text-secondary">HOW TO LAYER</span>
      <h2 className="mt-2 font-headline text-headline-md tracking-tight text-on-surface">
        Check each product page for directions
      </h2>
      <p className="mx-auto mt-2 max-w-xl font-body text-body-md text-on-surface-variant">
        Always follow the usage directions and precautions listed on each published product page
        and packaging.
      </p>
      <Link href="/shop" className="btn-line mt-5 inline-flex">
        Explore published products
      </Link>
    </div>
  );
}
