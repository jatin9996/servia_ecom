import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryName, concernBySlug } from "@/lib/catalog";
import { getProductBySlug, listProducts, listReviewsForSlug } from "@/server/data";
import { FREE_SHIPPING_AT, inr } from "@/lib/pricing";
import { toCard } from "@/lib/dto";
import { ProductGallery } from "@/components/product/gallery";
import { Stars } from "@/components/product/stars";
import { AddToBag } from "@/components/product/add-to-bag";
import { ProductCard } from "@/components/product/card";
import { ReviewForm } from "@/components/product/review-form";
import { ReviewsList } from "@/components/product/reviews-list";
import { WishlistButton } from "@/components/product/wishlist-button";
import { StickyBuyBar } from "@/components/product/sticky-buy";
import { RecentlyViewed, RecordViewed } from "@/components/product/recently-viewed";
import { ClinicalDossier } from "@/components/product/clinical-dossier";
import { Bottle } from "@/components/product/bottle";
import { PairAddButton } from "@/components/product/pair-add-button";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Formula" };
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravia.life";
  const url = `${baseUrl}/shop/${product.slug}`;
  const image = product.imageUrl || "/stitch/storefront/image_1.png";
  return {
    title: product.name,
    description: product.concernLine,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: product.name,
      description: product.concernLine,
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: product.concernLine,
      images: [image],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [found, reviewPayload, catalog] = await Promise.all([
    getProductBySlug(slug),
    listReviewsForSlug(slug),
    listProducts(),
  ]);
  if (!found) notFound();

  const product = {
    ...found,
    ingredients: [...found.ingredients].sort((a, b) => a.sort - b.sort),
    reviews: reviewPayload.reviews,
  };

  const pairs = catalog.filter((item) => product.pairsWith.includes(item.slug));
  const allActiveCards = catalog.map(toCard);

  const savings = Math.max(0, product.mrp - product.price);
  const discountPct =
    product.mrp > product.price ? Math.round((savings / product.mrp) * 100) : 0;

  const activeLabel = product.ingredients
    .slice(0, 3)
    .map((item) => `${item.concentration} ${item.name}`)
    .join(" + ")
    .toUpperCase();

  const primaryConcern = product.concerns[0]
    ? concernBySlug(product.concerns[0])
    : null;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravia.life";
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: product.imageUrl || `${baseUrl}/stitch/storefront/image_1.png`,
    brand: { "@type": "Brand", name: "Seravia Lifesciences" },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/shop/${product.slug}`,
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
    ...(product.ratingCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAvg.toFixed(1),
            reviewCount: product.ratingCount,
          },
        }
      : {}),
  };

  return (
    <div className="pb-[calc(5.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <RecordViewed slug={product.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />

      <div className="page pt-gutter-lg">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-gutter-sm text-on-surface-variant"
        >
          <Link
            href="/shop"
            className="inline-flex items-center gap-1 font-label text-label-sm hover:text-primary"
          >
            <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
              arrow_back
            </span>
            All Formulations
          </Link>
          {primaryConcern ? (
            <>
              <span aria-hidden="true" className="text-label-sm">
                /
              </span>
              <Link
                href={`/concern/${primaryConcern.slug}`}
                className="font-label text-label-sm hover:text-primary"
              >
                {primaryConcern.name}
              </Link>
            </>
          ) : null}
          <span aria-hidden="true" className="text-label-sm">
            /
          </span>
          <span className="font-label text-label-sm text-on-surface">{product.name}</span>
        </nav>
      </div>

      <section className="page py-gutter-xl">
        <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-6">
            <ProductGallery
              name={product.name}
              accent={product.accent}
              mark={product.mark}
              size={product.size}
              category={product.category}
              categoryLabel={categoryName(product.category)}
              badge={product.badge}
              whenToUse={product.whenToUse}
              skinTypes={product.skinTypes}
              ingredients={product.ingredients.map((item) => ({
                name: item.name,
                concentration: item.concentration,
                benefit: item.benefit,
              }))}
            />
          </div>

          <div className="flex flex-col gap-gutter-lg rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-lg lg:col-span-6 lg:p-gutter-xl">
            <div className="flex flex-col gap-gutter-sm">
              <div className="flex items-start justify-between gap-gutter-sm">
                <span className="min-w-0 flex-1 break-words font-mono text-[11px] leading-snug text-secondary sm:text-mono-sm">
                  {activeLabel}
                </span>
                {product.ratingCount > 0 ? (
                  <a
                    href="#reviews"
                    className="shrink-0 font-mono text-mono-sm tabular-nums text-on-surface-variant hover:text-primary"
                  >
                    {product.ratingAvg.toFixed(1)} ★ ({product.ratingCount})
                  </a>
                ) : (
                  <span className="shrink-0 font-mono text-mono-sm text-on-surface-variant">
                    New formula
                  </span>
                )}
              </div>

              <div className="flex flex-col items-start gap-2 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-gutter-md">
                <h1 className="font-headline text-headline-lg-mobile text-balance text-on-surface lg:text-headline-lg">
                  {product.name}
                </h1>
                <span className="font-mono text-headline-md tabular-nums text-on-surface">
                  {inr(product.price)}
                </span>
              </div>

              <p className="font-body text-body-lg text-pretty text-on-surface-variant">
                {product.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-gutter-sm md:grid-cols-4">
              {[
                { label: "Volume", value: product.size },
                { label: "Fragrance", value: "0.0%" },
                { label: "Use", value: product.whenToUse },
                { label: "SKU", value: product.sku },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:p-3"
                >
                  <p className="font-label text-label-sm text-on-surface-variant">{spec.label}</p>
                  <p className="mt-0.5 truncate font-mono text-mono-sm tabular-nums text-on-surface sm:text-mono-md">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>

            {product.mrp > product.price ? (
              <p className="font-label text-label-sm text-secondary">
                MRP {inr(product.mrp)} · Save {inr(savings)} ({discountPct}% off) · Incl. GST
              </p>
            ) : (
              <p className="font-label text-label-sm text-on-surface-variant">Incl. GST</p>
            )}

            <div className="flex flex-wrap items-center gap-2">
              {product.concerns.map((concernSlug) => {
                const concern = concernBySlug(concernSlug);
                return concern ? (
                  <Link
                    key={concernSlug}
                    href={`/concern/${concernSlug}`}
                    className="rounded-md border border-outline-variant bg-surface-low px-2.5 py-1 font-label text-label-sm text-on-surface transition-colors duration-state-change hover:border-primary"
                  >
                    {concern.name}
                  </Link>
                ) : null;
              })}
              <WishlistButton productId={product.id} label />
            </div>

            <div className="rounded-lg border border-outline-variant bg-surface-low p-4">
              <AddToBag product={toCard(product)} />
              <p className="mt-3 font-label text-label-sm text-on-surface-variant">
                {product.price >= FREE_SHIPPING_AT
                  ? "Qualifies for free clinical shipping across India."
                  : `Free shipping on orders above ${inr(FREE_SHIPPING_AT)} · Cash on Delivery available.`}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {["Fragrance-free", "Dispatched in 24h", "7-day returns", "UPI & COD"].map(
                (badge) => (
                  <div
                    key={badge}
                    className="rounded-md border border-outline-variant bg-surface-lowest px-3 py-2 text-center font-label text-label-sm text-on-surface/80"
                  >
                    {badge}
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      <section id="clinical-dossier" className="page py-section-md">
        <div className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-7">
            <ClinicalDossier
              ingredients={product.ingredients.map((item) => ({
                name: item.name,
                concentration: item.concentration,
                benefit: item.benefit,
              }))}
              howToUse={product.howToUse}
              whenToUse={product.whenToUse}
              doctorNote={product.doctorNote}
            />
          </div>

          <article className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl lg:col-span-5">
            <div>
              <span className="font-mono text-mono-sm text-secondary">FORMULATOR&apos;S NOTE</span>
              <h2 className="mt-1 font-title text-title-lg text-on-surface">Clinical rationale</h2>
              <p className="font-label text-label-sm text-on-surface-variant">
                Board-certified dermatology · Fragrance-free
              </p>
            </div>
            <p className="font-body text-body-md text-pretty text-on-surface-variant">
              “{product.doctorNote}”
            </p>
            {product.ratingCount > 0 ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <Stars value={product.ratingAvg} count={product.ratingCount} />
              </div>
            ) : null}
          </article>
        </div>
      </section>

      {pairs.length > 0 ? (
        <section className="page py-section-md">
          <div className="mb-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface">
              Complete the routine
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Dermatologist-recommended companion steps for this formula.
            </p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
            {pairs.map((item, index) => (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-gutter-lg">
                  <div className="grid h-24 w-full shrink-0 place-items-center rounded-lg bg-surface-low sm:w-28">
                    <Bottle
                      accent={item.accent}
                      mark={item.mark}
                      size={72}
                      category={item.category}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-mono-sm text-secondary">
                      STEP {String(index + 2).padStart(2, "0")} · PAIR
                    </span>
                    <h3 className="mt-0.5 font-title text-title-lg text-on-surface">
                      <Link href={`/shop/${item.slug}`} className="hover:text-primary">
                        {item.name}
                      </Link>
                    </h3>
                    <p className="mt-1 font-body text-body-md text-on-surface-variant">
                      {item.concernLine} · {item.size}
                    </p>
                    <p className="mt-1 font-mono text-mono-md tabular-nums text-on-surface sm:hidden">
                      {inr(item.price)}
                    </p>
                  </div>
                  <span className="hidden shrink-0 font-mono text-mono-md tabular-nums text-on-surface sm:inline">
                    {inr(item.price)}
                  </span>
                </div>
                <footer className="mt-gutter-md flex justify-end border-t border-outline-variant pt-gutter-md">
                  <PairAddButton product={toCard(item)} />
                </footer>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section id="reviews" className="border-t border-outline-variant bg-surface-low py-section-md">
        <div className="page">
          <span className="font-mono text-mono-sm text-secondary">WEAR NOTES</span>
          <h2 className="mt-2 font-headline text-headline-md text-on-surface">
            Customer reviews ({reviewPayload.ratingCount || product.reviews.length})
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <ReviewsList
              ratingAvg={
                reviewPayload.ratingAvg || product.ratingAvg
              }
              ratingCount={reviewPayload.ratingCount}
              ratingBreakdown={reviewPayload.ratingBreakdown}
              reviews={product.reviews.map((review) => ({
                id: review.id,
                author: review.author,
                rating: review.rating,
                title: review.title,
                body: review.body,
                skinType: review.skinType,
                ageRange: review.ageRange,
                concern: review.concern,
                verified: review.verified,
                photos: review.photos ?? [],
              }))}
            />
            <ReviewForm productId={product.id} />
          </div>
        </div>
      </section>

      {pairs.length > 0 ? (
        <section className="page py-section-md">
          <span className="font-mono text-mono-sm text-secondary">MORE FROM THE RANGE</span>
          <h2 className="mt-2 font-headline text-headline-md text-on-surface">Explore pairs</h2>
          <div className="mt-8 grid gap-gutter-lg sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((item) => (
              <ProductCard key={item.id} product={toCard(item)} />
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed products={allActiveCards} excludeSlug={product.slug} />

      <StickyBuyBar product={toCard(product)} />
    </div>
  );
}
