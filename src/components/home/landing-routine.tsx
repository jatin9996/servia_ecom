"use client";

import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { ProductMedia } from "@/components/product/product-media";
import { SectionHeading } from "@/components/home/section-heading";

export type RoutineStepInfo = {
  tag: string;
  slug: string;
  name: string;
  desc: string;
};

/**
 * Demo skincare routines and hardcoded demo SKUs were removed for launch.
 * Renders only when genuine routine steps are explicitly passed in.
 */
export function LandingRoutine({
  productsBySlug,
  title = "Skincare Routine",
  steps = [],
}: {
  productsBySlug: Record<string, Omit<BagItem, "qty">>;
  title?: string;
  steps?: RoutineStepInfo[];
}) {
  const { add } = useCart();
  const { show } = useToast();

  const resolved = steps
    .map((step) => ({ step, product: productsBySlug[step.slug] }))
    .filter((entry): entry is { step: RoutineStepInfo; product: Omit<BagItem, "qty"> } =>
      Boolean(entry.product),
    );

  if (resolved.length === 0) return null;

  const total = resolved.reduce((sum, entry) => sum + entry.product.price, 0);
  const mrpTotal = resolved.reduce((sum, entry) => sum + entry.product.mrp, 0);
  const savings = Math.max(0, mrpTotal - total);

  return (
    <section id="regimen" className="page scroll-mt-36 py-section-md">
      <SectionHeading
        kicker="Paired routine"
        title={title}
        copy="Sequenced steps built from published Seravia products."
      />
      <div className="rounded-md border border-outline-variant bg-surface-low p-4 sm:p-gutter-lg lg:p-gutter-xl">
        <div className="seravia-stagger mb-gutter-xl grid grid-cols-1 gap-gutter-lg md:grid-cols-3">
          {resolved.map(({ step, product }) => (
            <Link
              key={step.tag}
              href={`/shop/${step.slug}`}
              className="card flex h-full flex-col p-4"
            >
              <div className="relative aspect-[4/3] overflow-hidden rounded-md bg-surface-lowest">
                <ProductMedia
                  src={product.imageUrl}
                  alt={product.name}
                  accent={product.accent}
                  mark={product.mark}
                  category={product.category}
                  fallbackSize={96}
                  sizes="(max-width: 768px) 100vw, 33vw"
                  paddingClassName="p-3"
                />
              </div>
              <span className="mt-4 font-mono text-mono-sm text-secondary">{step.tag}</span>
              <h3 className="mt-1 font-title text-title-lg text-on-surface">{step.name}</h3>
              <p className="mt-2 font-body text-sm text-on-surface-variant">{step.desc}</p>
            </Link>
          ))}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-outline-variant pt-gutter-lg">
          <span className="font-mono text-mono-md tabular-nums text-secondary">
            {inr(total)}
            {savings > 0 ? ` (Save ${inr(savings)} vs MRP)` : ""}
          </span>
          <button
            type="button"
            onClick={() => {
              resolved.forEach(({ product }) => add(product, 1));
              show(`Added ${title} to cart`);
            }}
            className="btn"
          >
            Add routine to cart
          </button>
        </div>
      </div>
    </section>
  );
}
