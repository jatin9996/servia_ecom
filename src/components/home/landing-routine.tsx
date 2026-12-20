"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";
import { Bottle } from "@/components/product/bottle";
import { SectionHeading } from "@/components/home/section-heading";

type RoutineStepInfo = {
  tag: string;
  slug: string;
  name: string;
  desc: string;
};

const routines: Record<
  "am" | "pm",
  {
    title: string;
    steps: RoutineStepInfo[];
  }
> = {
  am: {
    title: "AM Defense 3-Step Protocol",
    steps: [
      {
        tag: "STEP 01 · TREAT",
        slug: "vitamin-c-15",
        name: "Vitamin C 15% + Ferulic",
        desc: "Apply 3–4 drops to dry skin to defend against daily UV pollution and brighten uneven tone.",
      },
      {
        tag: "STEP 02 · SEAL",
        slug: "ceramide-barrier-cream",
        name: "Ceramide Barrier Cream",
        desc: "Lock in hydration with 3:1 skin-identical ceramides and cholesterol before sunscreen.",
      },
      {
        tag: "STEP 03 · PROTECT",
        slug: "spf-50-fluid",
        name: "SPF 50 PA++++ Fluid",
        desc: "Two-finger length application for broad-spectrum UVA/UVB defense with zero white cast.",
      },
    ],
  },
  pm: {
    title: "PM Renewal 3-Step Protocol",
    steps: [
      {
        tag: "STEP 01 · TARGET",
        slug: "azelaic-10",
        name: "Azelaic Acid 10%",
        desc: "Calm evening redness, smooth texture, and fade post-acne marks comfortably.",
      },
      {
        tag: "STEP 02 · RENEW",
        slug: "retinol-0-3",
        name: "Retinol 0.3% Night Serum",
        desc: "Pea-sized layer cushioned with squalane to support overnight cellular turnover.",
      },
      {
        tag: "STEP 03 · RECOVER",
        slug: "ceramide-barrier-cream",
        name: "Ceramide Barrier Cream",
        desc: "Buffer and replenish overnight barrier lipids while you sleep.",
      },
    ],
  },
};

export function LandingRoutine({
  productsBySlug,
}: {
  productsBySlug: Record<string, Omit<BagItem, "qty">>;
}) {
  const { add } = useCart();
  const { show } = useToast();
  const [mode, setMode] = useState<"am" | "pm">("am");

  const current = routines[mode];
  const bundleItems = current.steps
    .map((step) => productsBySlug[step.slug])
    .filter((item): item is Omit<BagItem, "qty"> => Boolean(item));
  const total = bundleItems.reduce((sum, item) => sum + item.price, 0);
  const mrpTotal = bundleItems.reduce((sum, item) => sum + item.mrp, 0);
  const savings = Math.max(0, mrpTotal - total);

  return (
    <section id="regimen" className="page scroll-mt-36 py-section-md">
      <SectionHeading
        kicker="AM Defense · PM Renewal"
        title="Build your skincare routine"
        copy="A simple morning or evening ritual with thoughtfully sequenced steps. Code WELCOME10 for 10% off."
      />

      <div className="rounded-md border border-outline-variant bg-surface-low p-4 sm:p-gutter-lg lg:p-gutter-xl">
        <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-lg md:flex-row md:items-center">
          <p className="max-w-md font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
            Switch between the morning defence ritual and the evening renewal
            ritual. Product steps and add-to-cart behaviour stay the same.
          </p>

          <div className="inline-flex self-start rounded-full border border-outline-variant bg-surface-lowest p-1 md:self-auto">
            {(["am", "pm"] as const).map((tab) => {
              const active = mode === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setMode(tab)}
                  className={`rounded-full px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ${
                    active
                      ? "bg-primary text-primary-on"
                      : "text-on-surface-variant hover:text-on-surface"
                  }`}
                >
                  {tab === "am" ? "AM Defense" : "PM Renewal"}
                </button>
              );
            })}
          </div>
        </div>

        <div
          key={mode}
          className="seravia-stagger mb-gutter-xl grid grid-cols-1 gap-gutter-lg md:grid-cols-3"
        >
          {current.steps.map((step) => {
            const product = productsBySlug[step.slug];
            return (
              <Link
                key={step.tag}
                href={`/shop/${step.slug}`}
                className="card flex h-full flex-col p-4"
              >
                <div className="grid aspect-[4/3] place-items-center rounded-md bg-surface-lowest">
                  {product ? (
                    <Bottle
                      accent={product.accent}
                      mark={product.mark}
                      size={110}
                      category={product.category}
                    />
                  ) : null}
                </div>
                <span className="mt-4 font-mono text-mono-sm text-secondary">{step.tag}</span>
                <h3 className="mt-1 font-title text-title-lg text-on-surface underline-offset-4 hover:underline">
                  {step.name}
                </h3>
                <p className="mt-2 font-body text-sm text-on-surface-variant sm:text-body-md">
                  {step.desc}
                </p>
              </Link>
            );
          })}
        </div>

        <div className="flex flex-col justify-between gap-gutter-md border-t border-outline-variant pt-gutter-lg sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-baseline gap-gutter-md">
            <span className="font-title text-title-lg text-on-surface">{current.title}</span>
            <span className="font-mono text-mono-md tabular-nums text-secondary">
              {inr(total)}
              {savings > 0 ? ` (Save ${inr(savings)} vs MRP)` : ""}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              bundleItems.forEach((item) => add(item, 1));
              show(`Added ${current.title} to cart`);
            }}
            className="btn"
          >
            <span className="material-symbols-outlined text-title-md" aria-hidden="true">
              shopping_bag
            </span>
            <span>Add routine to cart</span>
          </button>
        </div>
      </div>
    </section>
  );
}
