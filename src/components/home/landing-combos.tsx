import Link from "next/link";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";
import { ProductMedia } from "@/components/product/product-media";
import { inr } from "@/lib/pricing";
import { mediaUrl } from "@/lib/media";
import type { Bundle } from "@/lib/types";

export function LandingCombos({ bundles }: { bundles: Bundle[] }) {
  const published = bundles.filter((b) => b.active && !b.archivedAt);
  if (published.length === 0) return null;

  return (
    <section
      id="combos"
      className="scroll-mt-36 border-y border-outline-variant bg-surface-low"
    >
      <div className="page py-section-md">
        <SectionHeading
          kicker="Paired routines"
          title="Exclusive Skincare Combos"
          copy="Better skincare routines. Better value."
          action={
            <Link href="/bundles" className="btn-line">
              View all kits
            </Link>
          }
        />
        <Reveal>
          <div className="grid gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
            {published.map((bundle) => {
              const price = bundle.sellingPrice ?? bundle.price ?? 0;
              const imgSrc = bundle.imageUrl ? mediaUrl(bundle.imageUrl) : null;
              return (
                <Link
                  key={bundle.id}
                  href={`/bundles/${bundle.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-lowest shadow-card transition duration-state-change hover:-translate-y-0.5 hover:border-primary hover:shadow-sheet"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-low">
                    <ProductMedia
                      src={imgSrc}
                      alt={bundle.name}
                      accent="#0b6e4f"
                      mark="KIT"
                      category="Bundle"
                      fallbackSize={92}
                      sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
                      paddingClassName="p-4"
                    />
                    {bundle.discountPercent > 0 ? (
                      <span className="promo-chip absolute left-3 top-3">
                        Save {bundle.discountPercent}%
                      </span>
                    ) : null}
                  </div>

                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                        {bundle.whenToUse || "Combo"} · {bundle.components.length}{" "}
                        {bundle.components.length === 1 ? "item" : "items"}
                      </span>
                      <span
                        className={`font-mono text-[10px] uppercase tracking-[0.12em] ${
                          bundle.inStock ? "text-primary" : "text-error"
                        }`}
                      >
                        {bundle.inStock
                          ? `${bundle.availableQty} available`
                          : "Out of stock"}
                      </span>
                    </div>

                    <h3 className="mt-3 font-title text-title-lg leading-tight text-on-surface group-hover:text-primary">
                      {bundle.name}
                    </h3>
                    {bundle.description ? (
                      <p className="mt-2 line-clamp-2 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                        {bundle.description}
                      </p>
                    ) : null}

                    <div className="mt-auto flex flex-wrap items-end justify-between gap-2 border-t border-outline-variant pt-4">
                      <div className="flex items-baseline gap-2">
                        <span className="font-mono text-headline-md tabular-nums text-on-surface">
                          {price > 0 ? inr(price) : "—"}
                        </span>
                        {bundle.combinedMrp > price && price > 0 ? (
                          <span className="font-mono text-mono-sm text-on-surface-variant line-through">
                            {inr(bundle.combinedMrp)}
                          </span>
                        ) : null}
                      </div>
                      {bundle.savings > 0 ? (
                        <span className="font-label text-[11px] font-medium text-promo">
                          Save {inr(bundle.savings)}
                        </span>
                      ) : null}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
