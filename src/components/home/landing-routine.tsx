"use client";

import { useState } from "react";
import Link from "next/link";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";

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
    <section id="regimen" className="page py-section-md">
      <div className="rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-lg lg:p-gutter-xl">
        <div className="mb-gutter-xl flex flex-col justify-between gap-gutter-lg md:flex-row md:items-center">
          <div className="flex flex-col gap-gutter-xs">
            <h2 className="font-headline text-[1.45rem] leading-snug text-on-surface sm:text-[1.75rem]">
              Build your skincare routine
            </h2>
            <p className="max-w-md font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
              A simple morning or evening ritual with thoughtfully sequenced
              steps. Code WELCOME10 for 10% off.
            </p>
          </div>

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
          {current.steps.map((step) => (
            <Link
              key={step.tag}
              href={`/shop/${step.slug}`}
              className="flex flex-col gap-gutter-sm border-t border-outline-variant pt-gutter-md transition-colors duration-state-change hover:border-primary"
            >
              <header>
                <span className="font-mono text-mono-sm text-secondary">{step.tag}</span>
                <h3 className="mt-1 font-title text-title-lg text-on-surface underline-offset-4 hover:underline">
                  {step.name}
                </h3>
              </header>
              <p className="font-body text-body-md text-on-surface-variant">{step.desc}</p>
            </Link>
          ))}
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
            className="inline-flex items-center justify-center gap-gutter-sm rounded bg-primary px-gutter-lg py-3 font-label text-label-lg text-primary-on transition-colors duration-state-change hover:bg-primary-container"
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
