"use client";

import { useState } from "react";
import { Bottle } from "@/components/product/bottle";

type GalleryIngredient = {
  name: string;
  concentration: string;
  benefit: string;
};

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

  const flow = [
    { num: "01", title: "Cleanse", active: category === "cleanser" },
    { num: "02", title: "Treat", active: category === "serum" || category === "treatment" },
    { num: "03", title: "Moisturise", active: category === "moisturiser" },
    { num: "04", title: "Protect (AM)", active: category === "sunscreen" },
  ];

  return (
    <div className="flex flex-col gap-gutter-md lg:sticky lg:top-36">
      <div className="group relative aspect-[4/3] overflow-hidden rounded-md bg-surface-low">
        {tab === "bottle" ? (
          <div className="grid h-full place-items-center py-6">
            <div className="transition duration-500 ease-out group-hover:scale-[1.08]">
              <Bottle accent={accent} mark={mark} size={300} title={name} category={category} />
            </div>
            <p className="absolute bottom-3 left-1/2 hidden -translate-x-1/2 font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-variant sm:block">
              Hover to zoom
            </p>
          </div>
        ) : null}

        {tab === "actives" ? (
          <div className="flex h-full flex-col p-6">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <span className="font-mono text-mono-sm uppercase text-secondary">
                Clinical formula card
              </span>
              <span className="font-mono text-mono-md text-on-surface">{mark}</span>
            </div>
            <p className="mt-4 font-title text-title-lg text-on-surface">{name}</p>
            <div className="mt-4 max-h-[240px] space-y-2 overflow-auto">
              {ingredients.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-outline-variant bg-surface-lowest p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-label-sm text-on-surface">{item.name}</span>
                    <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                      {item.concentration}
                    </span>
                  </div>
                  <p className="mt-1 font-body text-label-sm text-on-surface-variant">
                    {item.benefit}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {tab === "routine" ? (
          <div className="flex h-full flex-col p-6">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <span className="font-mono text-mono-sm uppercase text-secondary">
                Regimen placement
              </span>
              <span className="rounded-full bg-surface-lowest px-2.5 py-0.5 font-label text-label-sm text-on-surface">
                {whenToUse}
              </span>
            </div>
            <p className="mt-4 font-title text-title-lg text-on-surface">
              {badge ?? categoryLabel}
            </p>
            <p className="mt-1 font-body text-label-sm text-on-surface-variant">
              Suited for {skinTypes.join(", ")} skin · {size}
            </p>
            <div className="mt-4 space-y-2">
              {flow.map((item) => (
                <div
                  key={item.num}
                  className={`flex items-center justify-between rounded-lg border px-4 py-3 font-label text-label-sm ${
                    item.active
                      ? "border-primary bg-primary text-primary-on"
                      : "border-outline-variant bg-surface-lowest text-on-surface-variant"
                  }`}
                >
                  <span>
                    {item.num} · {item.title}
                  </span>
                  {item.active ? (
                    <span className="rounded-full bg-primary-on px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                      This formula
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="grid grid-cols-3 gap-2 sm:gap-gutter-md">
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
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={`aspect-[4/3] rounded-lg border px-2 py-2 font-label text-[11px] transition-colors duration-state-change sm:px-3 sm:text-label-sm ${
              tab === item.id
                ? "border-2 border-primary bg-surface-lowest text-primary"
                : "border-outline-variant bg-surface-low text-on-surface hover:border-primary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
