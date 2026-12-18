"use client";

import { useState } from "react";

export function IngredientList({
  ingredients,
}: {
  ingredients: { name: string; concentration: string; benefit: string }[];
}) {
  const [open, setOpen] = useState<string | null>(ingredients[0]?.name ?? null);
  return (
    <div className="border-t border-outline-variant">
      {ingredients.map((item) => {
        const expanded = open === item.name;
        return (
          <div key={item.name} className="border-b border-outline-variant">
            <button
              type="button"
              className="flex w-full items-center justify-between py-4 text-left"
              onClick={() => setOpen(expanded ? null : item.name)}
              aria-expanded={expanded}
            >
              <span>
                <span className="font-title text-title-md text-on-surface">{item.name}</span>
                <span className="ml-3 font-mono text-mono-sm text-secondary">
                  {item.concentration}
                </span>
              </span>
              <span className="text-on-surface-variant">{expanded ? "–" : "+"}</span>
            </button>
            {expanded ? (
              <p className="pb-4 font-body text-body-md leading-relaxed text-on-surface/75">
                {item.benefit}
              </p>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
