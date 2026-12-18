"use client";

import { useState } from "react";

type Ingredient = {
  name: string;
  concentration: string;
  benefit: string;
};

const tabs = [
  { id: "actives", label: "What's Inside" },
  { id: "layering", label: "How to Use" },
  { id: "doctor", label: "Care Note" },
] as const;

type TabId = (typeof tabs)[number]["id"];

export function ClinicalDossier({
  ingredients,
  howToUse,
  whenToUse,
  doctorNote,
}: {
  ingredients: Ingredient[];
  howToUse: string;
  whenToUse: string;
  doctorNote: string;
}) {
  const [tab, setTab] = useState<TabId>("actives");

  return (
    <div className="rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-lg lg:p-gutter-xl">
      <div
        role="tablist"
        aria-label="Product details"
        className="flex flex-wrap items-center gap-gutter-sm border-b border-outline-variant pb-gutter-lg"
      >
        {tabs.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(item.id)}
              className={`rounded-full px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change sm:px-gutter-md sm:py-2 sm:text-label-lg ${
                active
                  ? "bg-primary text-primary-on"
                  : "border border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {tab === "actives" ? (
        <div role="tabpanel" className="flex flex-col gap-gutter-md pt-gutter-lg">
          <p className="font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
            Discover the ingredients that make up this product and their role in your skincare
            routine.
          </p>
          {ingredients.map((item) => (
            <div
              key={item.name}
              className="flex items-start justify-between gap-gutter-md rounded-lg border border-outline-variant bg-surface-lowest p-gutter-md"
            >
              <div>
                <h3 className="font-title text-title-md text-on-surface">{item.name}</h3>
                <p className="font-body text-body-md text-on-surface-variant">{item.benefit}</p>
              </div>
              <span className="shrink-0 font-mono text-mono-md tabular-nums text-secondary">
                {item.concentration}
              </span>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "layering" ? (
        <div role="tabpanel" className="pt-gutter-lg">
          <div className="rounded-lg border border-outline-variant bg-surface-lowest p-gutter-md">
            <span className="font-mono text-mono-sm text-secondary">
              MAKE IT PART OF YOUR ROUTINE · {whenToUse.toUpperCase()}
            </span>
            <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
              {howToUse}
            </p>
            <p className="mt-3 font-label text-label-sm text-on-surface-variant">
              Always follow the directions on the product packaging.
            </p>
          </div>
        </div>
      ) : null}

      {tab === "doctor" ? (
        <div role="tabpanel" className="pt-gutter-lg">
          <div className="rounded-lg border border-outline-variant bg-surface-lowest p-gutter-md">
            <span className="font-mono text-mono-sm text-secondary">THOUGHTFUL GUIDANCE</span>
            <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
              “{doctorNote}”
            </p>
          </div>
        </div>
      ) : null}
    </div>
  );
}
