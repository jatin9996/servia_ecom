import type { Metadata } from "next";
import Link from "next/link";
import { nestFetch } from "@/lib/nest";
import { mediaUrl } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Bundle } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Routine Kits & Bundles",
  description:
    "Dermatologist-paired skincare bundles for pigmentation, acne, and barrier repair.",
};

export default async function BundlesPage() {
  const res = await nestFetch<Bundle[]>("/bundles");
  const bundles = res.ok && Array.isArray(res.data) ? res.data : [];

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="rounded-md border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="section-kicker">Exclusive combos</span>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="section-title">Routine kits &amp; combos</h1>
            <p className="section-copy">
              Compatible formulas paired so you never have to guess which active goes with what.
            </p>
          </div>
          <Link href="/routine" className="btn-line">
            Or take the 60s quiz →
          </Link>
        </div>
      </section>

      {bundles.length === 0 ? (
        <section className="rounded-md border border-dashed border-outline-variant bg-surface-lowest p-gutter-xl text-center">
          <p className="font-title text-title-md text-on-surface">
            New routine combos are coming soon.
          </p>
          <p className="mt-2 text-body-sm text-on-surface-variant">
            Explore individual formulations while we finalize our curated skincare kits.
          </p>
          <Link href="/shop" className="btn-primary mt-5 inline-flex">
            Browse all products
          </Link>
        </section>
      ) : (
        <div className="grid gap-gutter-lg md:grid-cols-2 lg:grid-cols-3">
          {bundles.map((bundle) => {
            const price = bundle.sellingPrice ?? bundle.price ?? 0;
            return (
              <Link
                key={bundle.id}
                href={`/bundles/${bundle.slug}`}
                className="group flex flex-col overflow-hidden rounded-md border border-outline-variant bg-surface-lowest transition-colors hover:border-primary"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-surface-low">
                  {bundle.imageUrl ? (
                    <img
                      src={mediaUrl(bundle.imageUrl)}
                      alt={bundle.name}
                      className="h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-body-sm text-on-surface-variant">
                      No image
                    </div>
                  )}
                  {bundle.discountPercent > 0 && (
                    <span className="absolute left-3 top-3 rounded bg-primary px-2 py-0.5 font-mono text-mono-sm text-primary-on">
                      SAVE {bundle.discountPercent}%
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col gap-2 p-gutter-md">
                  <span className="font-mono text-mono-sm uppercase text-secondary">
                    {bundle.whenToUse || "Combo"} · {bundle.components.length} products
                  </span>
                  <h2 className="font-title text-title-md text-on-surface group-hover:text-primary">
                    {bundle.name}
                  </h2>
                  {bundle.description && (
                    <p className="line-clamp-2 text-body-sm text-on-surface-variant">
                      {bundle.description}
                    </p>
                  )}
                  <div className="mt-auto flex items-end justify-between border-t border-outline-variant pt-3">
                    <div className="flex items-baseline gap-2">
                      <span className="font-title text-title-md text-on-surface">
                        {price > 0 ? inr(price) : "—"}
                      </span>
                      {bundle.combinedMrp > price && price > 0 && (
                        <span className="text-body-sm text-on-surface-variant line-through">
                          {inr(bundle.combinedMrp)}
                        </span>
                      )}
                    </div>
                    <span
                      className={`font-mono text-mono-sm ${
                        bundle.inStock ? "text-primary" : "text-error"
                      }`}
                    >
                      {bundle.inStock ? `${bundle.availableQty} available` : "Out of stock"}
                    </span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
