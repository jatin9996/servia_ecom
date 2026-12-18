import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";
import { BUNDLES } from "@/lib/bundles";
import { toCard } from "@/lib/dto";
import { BundleCard } from "@/components/product/bundle-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Routine Kits & Bundles",
  description:
    "Dermatologist-paired skincare bundles for pigmentation, acne, and barrier repair.",
};

export default function BundlesPage() {
  const bySlug = new Map(
    store.products
      .filter((product) => product.active)
      .map((product) => [product.slug, toCard(product)])
  );

  const kits = BUNDLES.map((bundle) => ({
    ...bundle,
    products: bundle.productSlugs
      .map((slug) => bySlug.get(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
  })).filter((kit) => kit.products.length > 0);

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">CURATED KITS</span>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
              Routine kits &amp; combos
            </h1>
            <p className="mt-3 max-w-2xl font-body text-body-md text-on-surface-variant">
              Compatible formulas paired by our founding dermatologist so you never have to guess
              which active goes with what.
            </p>
          </div>
          <Link href="/routine" className="btn-line">
            Or take the 60s quiz →
          </Link>
        </div>
      </section>

      <div className="grid gap-gutter-lg lg:grid-cols-3">
        {kits.map((kit) => (
          <BundleCard
            key={kit.slug}
            name={kit.name}
            tagline={kit.tagline}
            whenToUse={kit.whenToUse}
            products={kit.products}
          />
        ))}
      </div>
    </div>
  );
}
