import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Ingredients" };

export default async function IngredientsPage() {
  const ingredients = store.products
    .flatMap((product) =>
      product.ingredients.map((item) => ({ ...item, product }))
    )
    .sort((a, b) => a.name.localeCompare(b.name));

  const groups = new Map<
    string,
    { concentration: string; benefit: string; products: { slug: string; name: string }[] }
  >();
  for (const item of ingredients) {
    const current = groups.get(item.name) ?? {
      concentration: item.concentration,
      benefit: item.benefit,
      products: [],
    };
    current.products.push({ slug: item.product.slug, name: item.product.name });
    groups.set(item.name, current);
  }

  return (
    <div className="page py-12">
      <div className="rounded-2xl border border-line bg-ivory p-7 sm:p-10">
        <p className="eyebrow">Ingredient index</p>
        <h1 className="mt-2 max-w-2xl font-serif text-4xl tracking-tight text-ink sm:text-5xl">
          Every named active, with the dose on the bottle.
        </h1>
        <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ink/75">
          Tap through to any formula. Concentrations are cosmetic strengths, disclosed so you can compare them with your dermatologist — not so a label can sound louder.
        </p>
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {[...groups.entries()].map(([name, group]) => (
          <article key={name} className="rounded-xl border border-line bg-paper p-6 transition hover:border-clay/50">
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-serif text-2xl text-ink">{name}</h2>
              <span className="rounded-full bg-sand px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-clay">
                {group.concentration}
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-ink/80">{group.benefit}</p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-4">
              {group.products.map((product) => (
                <Link
                  key={product.slug}
                  href={`/shop/${product.slug}`}
                  className="rounded-md border border-line bg-ivory px-3 py-1 text-xs font-medium text-ink transition hover:border-clay hover:text-clay"
                >
                  {product.name} →
                </Link>
              ))}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
