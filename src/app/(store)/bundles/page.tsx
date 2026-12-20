import type { Metadata } from "next";
import Link from "next/link";
import { BUNDLES } from "@/lib/bundles";
import { listProducts } from "@/server/data";
import { toCard } from "@/lib/dto";
import { BundleCard } from "@/components/product/bundle-card";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Routine Kits & Bundles",
  description:
    "Dermatologist-paired skincare bundles for pigmentation, acne, and barrier repair.",
};

export default async function BundlesPage() {
  const products = await listProducts();
  const bySlug = new Map(products.map((product) => [product.slug, toCard(product)]));

  const kits = BUNDLES.map((bundle) => ({
    ...bundle,
    products: bundle.productSlugs
      .map((slug) => bySlug.get(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
  })).filter((kit) => kit.products.length > 0);

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <section className="rounded-md border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="section-kicker">Exclusive combos</span>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="section-title">
              Routine kits &amp; combos
            </h1>
            <p className="section-copy">
              Compatible formulas paired so you never have to guess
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
