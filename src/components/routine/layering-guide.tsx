"use client";

import { useState } from "react";
import Link from "next/link";

const regimens = {
  AM: {
    label: "Morning Protection (AM)",
    note: "Focus on gentle cleansing, antioxidant protection against UV & pollution, and broad-spectrum SPF.",
    steps: [
      {
        num: "01",
        role: "Cleanse",
        name: "Gentle Amino Cleanser",
        slug: "amino-cleanser",
        tip: "Wash for 30 seconds with cool or lukewarm water; no tight after-feel.",
      },
      {
        num: "02",
        role: "Antioxidant Serum",
        name: "Vitamin C 15% + Ferulic",
        slug: "vitamin-c-15",
        tip: "3 drops on dry skin to brighten dullness and defend against daily commute pollution.",
      },
      {
        num: "03",
        role: "Hydrate",
        name: "Ceramide Barrier Cream",
        slug: "ceramide-barrier-cream",
        tip: "Optional pea-size layer if your skin stays in air-conditioning.",
      },
      {
        num: "04",
        role: "Sunscreen",
        name: "SPF 50 PA++++ Fluid",
        slug: "spf-50-fluid",
        tip: "Two finger-lengths over face and neck — zero grey cast on Indian skin tones.",
      },
    ],
  },
  PM: {
    label: "Evening Repair (PM)",
    note: "Remove sunscreen completely, target one concern with a single active, and cushion the skin barrier overnight.",
    steps: [
      {
        num: "01",
        role: "Double Cleanse",
        name: "Gentle Amino Cleanser",
        slug: "amino-cleanser",
        tip: "A mild second pass removes city dust and water-resistant sunscreen.",
      },
      {
        num: "02",
        role: "Targeted Active",
        name: "Niacinamide 10% or Retinol 0.3%",
        slug: "niacinamide-10-zinc",
        tip: "Use one active per evening — avoid layering retinol on the same night as AHA/BHA.",
      },
      {
        num: "03",
        role: "Barrier Seal",
        name: "Ceramide Barrier Cream",
        slug: "ceramide-barrier-cream",
        tip: "Ceramides, cholesterol, and fatty acids calm skin while you sleep.",
      },
      {
        num: "04",
        role: "Weekly Reset",
        name: "AHA BHA Toner 5% (2× week)",
        slug: "aha-bha-toner",
        tip: "Swap in twice a week instead of retinol for smoother texture and clearer pores.",
      },
    ],
  },
} as const;

export function LayeringGuide() {
  const [period, setPeriod] = useState<"AM" | "PM">("AM");
  const current = regimens[period];

  return (
    <div className="rounded-2xl border border-line bg-paper p-6 sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">How to layer</p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            {current.label}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-stone">{current.note}</p>
        </div>

        <div className="inline-flex rounded-full border border-line bg-ivory p-1">
          {(["AM", "PM"] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setPeriod(tab)}
              className={`rounded-full px-5 py-1.5 text-xs font-semibold tracking-wide transition ${
                period === tab
                  ? "bg-ink text-ivory"
                  : "text-stone hover:text-ink"
              }`}
            >
              {tab === "AM" ? "Morning (AM)" : "Night (PM)"}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {current.steps.map((step) => (
          <Link
            key={step.num + step.name}
            href={`/shop/${step.slug}`}
            className="group flex flex-col justify-between rounded-xl border border-line bg-ivory p-5 transition hover:-translate-y-0.5 hover:border-clay hover:bg-paper"
          >
            <div>
              <div className="flex items-center justify-between text-[11px] font-semibold uppercase tracking-[0.14em]">
                <span className="text-clay">Step {step.num}</span>
                <span className="rounded-full bg-sand px-2.5 py-0.5 text-sage">
                  {step.role}
                </span>
              </div>
              <h3 className="mt-3 font-serif text-xl text-ink group-hover:text-clay">
                {step.name}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-stone">
                {step.tip}
              </p>
            </div>
            <span className="mt-4 text-xs font-medium text-clay">
              View formula →
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
