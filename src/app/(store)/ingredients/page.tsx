import type { Metadata } from "next";
import Link from "next/link";
import { listProducts } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Ingredients" };

export default async function IngredientsPage() {
  const catalog = await listProducts();
  const ingredients = catalog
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
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">INGREDIENT INDEX</span>
        <h1 className="mt-2 max-w-2xl font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          Every named active, with the dose on the bottle.
        </h1>
        <p className="mt-4 max-w-2xl font-body text-body-md text-on-surface-variant">
          Tap through to any formula. Concentrations are cosmetic strengths, disclosed so you can
          compare them with your dermatologist — not so a label can sound louder.
        </p>
      </section>

      <div className="grid gap-gutter-md md:grid-cols-2">
        {[...groups.entries()].map(([name, group]) => (
          <article
            key={name}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg transition-colors duration-state-change hover:border-primary/40"
          >
            <div className="flex items-start justify-between gap-3">
              <h2 className="font-title text-title-lg text-on-surface">{name}</h2>
              <span className="rounded-full bg-surface-low px-3 py-1 font-mono text-mono-sm text-secondary">
                {group.concentration}
              </span>
            </div>
            <p className="mt-3 font-body text-body-md text-on-surface/80">{group.benefit}</p>
            <div className="mt-4 flex flex-wrap gap-2 border-t border-outline-variant pt-4">
              {group.products.map((product) => (
                <Link
                  key={product.slug}
                  href={`/shop/${product.slug}`}
                  className="rounded-md border border-outline-variant bg-surface-low px-3 py-1 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-primary hover:text-primary"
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
