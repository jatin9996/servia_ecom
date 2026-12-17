"use client";

import { useState } from "react";
import { Bottle } from "@/components/product/bottle";

type GalleryIngredient = {
  name: string;
  concentration: string;
  benefit: string;
};

const steps = [
  { key: "cleanser", label: "01 Cleanse" },
  { key: "serum", label: "02 Treat" },
  { key: "treatment", label: "02 Treat" },
  { key: "moisturiser", label: "03 Moisturise" },
  { key: "sunscreen", label: "04 Protect" },
];

export function ProductGallery({
  name,
  accent,
  mark,
  size,
  category,
  categoryLabel,
  badge,
  whenToUse,
  skinTypes,
  ingredients,
}: {
  name: string;
  accent: string;
  mark: string;
  size: string;
  category: string;
  categoryLabel: string;
  badge: string | null;
  whenToUse: string;
  skinTypes: string[];
  ingredients: GalleryIngredient[];
}) {
  const [tab, setTab] = useState<"bottle" | "actives" | "routine">("bottle");
  const currentStepLabel =
    steps.find((s) => s.key === category)?.label ?? "02 Treat";

  const flow = [
    { num: "01", title: "Cleanse", active: category === "cleanser" },
    { num: "02", title: "Treat", active: category === "serum" || category === "treatment" },
    { num: "03", title: "Moisturise", active: category === "moisturiser" },
    { num: "04", title: "Protect (AM)", active: category === "sunscreen" },
  ];

  return (
    <div className="rounded-2xl border border-line bg-sand p-6 sm:p-8 lg:sticky lg:top-28">
      <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-stone">
        <span>{badge ?? categoryLabel}</span>
        <span>
          {whenToUse} · {size}
        </span>
      </div>

      {tab === "bottle" ? (
        <div className="grid min-h-[380px] place-items-center py-6">
          <Bottle
            accent={accent}
            mark={mark}
            size={320}
            title={name}
            category={category}
          />
        </div>
      ) : null}

      {tab === "actives" ? (
        <div className="my-6 min-h-[332px] rounded-xl border border-line bg-paper p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-clay">
              Clinical formula card
            </span>
            <span className="text-xs font-semibold text-ink">{mark}</span>
          </div>
          <p className="mt-4 font-serif text-2xl text-ink">{name}</p>
          <div className="mt-5 space-y-3">
            {ingredients.map((item) => (
              <div
                key={item.name}
                className="rounded-lg border border-line bg-ivory p-3.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-ink">{item.name}</span>
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-clay">
                    {item.concentration}
                  </span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-stone">
                  {item.benefit}
                </p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {tab === "routine" ? (
        <div className="my-6 min-h-[332px] rounded-xl border border-line bg-paper p-6">
          <div className="flex items-center justify-between border-b border-line pb-3">
            <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-sage">
              Regimen placement
            </span>
            <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-semibold text-ink">
              {whenToUse}
            </span>
          </div>
          <p className="mt-4 font-serif text-2xl text-ink">{currentStepLabel}</p>
          <p className="mt-1 text-xs text-stone">
            Suited for {skinTypes.join(", ")} skin
          </p>
          <div className="mt-5 space-y-2.5">
            {flow.map((item) => (
              <div
                key={item.num}
                className={`flex items-center justify-between rounded-lg border px-4 py-3 text-xs ${
                  item.active
                    ? "border-clay bg-sage font-medium text-ivory"
                    : "border-line bg-ivory text-stone"
                }`}
              >
                <span>
                  {item.num} · {item.title}
                </span>
                {item.active ? (
                  <span className="rounded-full bg-ivory px-2 py-0.5 text-[10px] font-semibold text-ink">
                    This formula
                  </span>
                ) : null}
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Thumbnail / View Switcher */}
      <div className="mt-2 grid grid-cols-3 gap-2 border-t border-line/70 pt-4">
        {(
          [
            { id: "bottle", label: "Packaging" },
            { id: "actives", label: "Actives" },
            { id: "routine", label: "Step order" },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
              tab === item.id
                ? "border-ink bg-ink text-ivory"
                : "border-line bg-paper text-ink hover:border-clay"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
