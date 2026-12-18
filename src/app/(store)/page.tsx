import Link from "next/link";
import Image from "next/image";
import { store } from "@/lib/store";
import { LandingCatalog, type LandingProduct } from "@/components/home/landing-catalog";
import { LandingRoutine } from "@/components/home/landing-routine";
import { LandingDoctors } from "@/components/home/landing-doctors";
import type { BagItem } from "@/components/cart/cart-context";

export const dynamic = "force-dynamic";

function toLanding(product: (typeof store.products)[number]): LandingProduct {
  const topActive = product.ingredients[0];
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    concernLine: product.concernLine,
    price: product.price,
    mrp: product.mrp,
    accent: product.accent,
    mark: product.mark,
    size: product.size,
    stock: product.stock,
    category: product.category,
    description: product.description,
    whenToUse: product.whenToUse,
    concerns: product.concerns,
    activeLabel: topActive
      ? `${topActive.concentration} ${topActive.name}`.toUpperCase()
      : product.mark,
  };
}

function toBagBase(product: (typeof store.products)[number]): Omit<BagItem, "qty"> {
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    concernLine: product.concernLine,
    price: product.price,
    mrp: product.mrp,
    accent: product.accent,
    mark: product.mark,
    size: product.size,
    stock: product.stock,
    category: product.category,
  };
}

export default async function HomePage() {
  const products = store.products
    .filter((product) => product.active)
    .sort((a, b) => a.featured - b.featured);

  const landingProducts = products.map(toLanding);
  const productsBySlug = Object.fromEntries(
    products.map((product) => [product.slug, toBagBase(product)])
  );

  return (
    <>
      {/* Compact Editorial Hero — Stitch storefront */}
      <section className="page pb-section-md pt-gutter-xl">
        <div className="grid grid-cols-1 items-center gap-gutter-lg rounded-xl border border-outline-variant bg-surface-low p-4 sm:gap-gutter-xl sm:p-gutter-lg lg:grid-cols-12 lg:p-gutter-xl">
          <div className="flex flex-col gap-gutter-lg lg:col-span-6">
            <div className="flex flex-wrap items-center gap-gutter-sm">
              <span className="max-w-full break-words rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 font-mono text-[10px] leading-snug text-secondary sm:text-mono-sm">
                FORMULATED BY BOARD-CERTIFIED DERMATOLOGISTS
              </span>
            </div>

            <h1 className="font-display text-display-lg-mobile text-balance text-on-surface lg:text-display-lg">
              Clinical actives at transparent concentrations.
            </h1>

            <p className="max-w-prose font-body text-body-lg text-pretty text-on-surface-variant">
              Doctor-owned clinical skincare for Indian skin and climate. Every formula publishes
              exact active percentages, intended use, and barrier-safe layering guidance — no
              fragrance, no hype.
            </p>

            <div className="flex flex-col gap-3 pt-gutter-xs sm:flex-row sm:flex-wrap sm:items-center sm:gap-gutter-md">
              <Link href="#catalog" className="btn w-full sm:w-auto sm:px-gutter-lg">
                Shop all formulations
              </Link>
              <Link href="#regimen" className="btn-line w-full sm:w-auto sm:px-gutter-lg">
                Build 3-step routine
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-outline-variant bg-surface-container">
              <Image
                src="/stitch/storefront/image_1.png"
                alt="SERAVIA clinical skincare serum bottles on an alabaster plinth"
                width={960}
                height={600}
                priority
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <LandingCatalog products={landingProducts} />
      <LandingRoutine productsBySlug={productsBySlug} />
      <LandingDoctors />
    </>
  );
}
