import Link from "next/link";
import { Bottle } from "@/components/product/bottle";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";
import type { Product } from "@/lib/types";

export function LandingIngredients({ products }: { products: Product[] }) {
  const items = products
    .map((product) => {
      const lead = product.ingredients[0];
      if (!lead) return null;
      return {
        slug: product.slug,
        productName: product.name,
        accent: product.accent,
        mark: product.mark,
        category: product.category,
        name: lead.name,
        concentration: lead.concentration,
        benefit: lead.benefit,
      };
    })
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .slice(0, 8);

  if (items.length === 0) return null;

  return (
    <section id="ingredients" className="page py-section-md">
      <SectionHeading
        kicker="Benefits and ingredients"
        title="Named actives, with the dose on the bottle."
        copy="Each formula lists the lead active, its strength, and what it is used for in everyday skincare."
        action={
          <Link
            href="/ingredients"
            className="font-label text-label-lg text-primary underline underline-offset-4"
          >
            Open the ingredient index →
          </Link>
        }
      />
      <Reveal>
        <div className="seravia-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <Link
              key={item.slug}
              href={`/shop/${item.slug}`}
              className="card flex h-full flex-col p-4"
            >
              <div className="grid aspect-[5/4] place-items-center rounded-md bg-surface-low">
                <Bottle
                  accent={item.accent}
                  mark={item.mark}
                  size={96}
                  category={item.category}
                />
              </div>
              <p className="mt-4 font-label text-[10px] uppercase tracking-[0.14em] text-on-surface-variant">
                {item.concentration} {item.name}
              </p>
              <h3 className="mt-1 font-title text-title-md text-on-surface">{item.productName}</h3>
              <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant">
                {item.benefit}
              </p>
            </Link>
          ))}
        </div>
      </Reveal>
    </section>
  );
}
