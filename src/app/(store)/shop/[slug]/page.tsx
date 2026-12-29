import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { categoryName, concernBySlug } from "@/lib/catalog";
import { CATEGORY_FORM } from "@/lib/brand";
import { getProductBySlug, getStoreSettings, listActiveOffers, listProducts, listReviewsForSlug } from "@/server/data";
import { toCard } from "@/lib/dto";
import { ProductGallery } from "@/components/product/gallery";
import { Stars } from "@/components/product/stars";
import { PdpVariantPurchase } from "@/components/product/pdp-variant-purchase";
import { ProductCard } from "@/components/product/card";
import { ReviewForm } from "@/components/product/review-form";
import { ReviewsList } from "@/components/product/reviews-list";
import { WishlistButton } from "@/components/product/wishlist-button";
import { RecentlyViewed, RecordViewed } from "@/components/product/recently-viewed";
import { ClinicalDossier } from "@/components/product/clinical-dossier";
import { ProductMedia } from "@/components/product/product-media";
import { PairAddButton } from "@/components/product/pair-add-button";
import { mediaOrigin } from "@/lib/media";
import { inr } from "@/lib/pricing";
import { resolveSeoImageUrl } from "@/lib/seo-media";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Formula" };
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://seravialifesciences.com").replace(/\/+$/, "");
  const url = `${baseUrl}/shop/${product.slug}`;
  const image = resolveSeoImageUrl(
    product.socialImageUrl || product.imageUrl || product.images?.[0]?.url,
    baseUrl,
    mediaOrigin(),
  );
  return {
    title: product.seoTitle || product.name,
    description: product.seoDescription || product.concernLine,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      url,
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.concernLine,
      images: [{ url: image, alt: product.name }],
    },
    twitter: {
      card: "summary_large_image",
      title: product.seoTitle || product.name,
      description: product.seoDescription || product.concernLine,
      images: [image],
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [found, reviewPayload, catalog, offers, storeSettings] = await Promise.all([
    getProductBySlug(slug),
    listReviewsForSlug(slug),
    listProducts(),
    listActiveOffers(),
    getStoreSettings(),
  ]);
  if (!found) notFound();
  const freeShippingThreshold =
    typeof storeSettings?.freeShippingThreshold === "number" &&
    storeSettings.freeShippingThreshold > 0
      ? storeSettings.freeShippingThreshold
      : null;

  const product = {
    ...found,
    ingredients: [...found.ingredients].sort((a, b) => a.sort - b.sort),
    reviews: reviewPayload.reviews,
  };

  const related = [...product.pairsWith, ...(product.relatedSlugs ?? [])];
  const pairs = catalog.filter((item) => related.includes(item.slug));
  const allActiveCards = catalog.map(toCard);

  const topIngredients = product.ingredients.slice(0, 3);
  const allSameHighlight =
    topIngredients.length > 0 &&
    topIngredients.every(
      (item) =>
        (item.concentration || "").trim().toLowerCase() ===
        (topIngredients[0].concentration || "").trim().toLowerCase(),
    );
  const activeLabel = topIngredients.length
    ? allSameHighlight && topIngredients[0].concentration?.trim()
      ? `${topIngredients[0].concentration.trim()} · ${topIngredients.map((item) => item.name).join(" + ")}`.toUpperCase()
      : topIngredients
          .map((item) => [item.concentration?.trim(), item.name].filter(Boolean).join(" "))
          .join(" + ")
          .toUpperCase()
    : "";

  const primaryConcern = product.concerns[0]
    ? concernBySlug(product.concerns[0])
    : null;

  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://seravialifesciences.com").replace(/\/+$/, "");
  const absoluteImage = resolveSeoImageUrl(
    product.imageUrl || product.images?.[0]?.url,
    baseUrl,
    mediaOrigin(),
  );
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    image: absoluteImage,
    brand: { "@type": "Brand", name: "Seravia Lifesciences" },
    offers: {
      "@type": "Offer",
      url: `${baseUrl}/shop/${product.slug}`,
      priceCurrency: "INR",
      price: product.price ?? 0,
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
            Shop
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

      <section className="page py-4 sm:py-gutter-xl">
        <div className="flex flex-col gap-4 lg:grid lg:grid-cols-12 lg:items-start lg:gap-gutter-xl">
          {/* Mobile order 2 / Desktop col 1-5: Gallery */}
          <div className="order-2 lg:order-1 lg:col-span-5 lg:row-span-2">
            <ProductGallery
              name={product.name}
              imageUrl={product.imageUrl}
              images={product.images ?? []}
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

          {/* Mobile order 1 / Desktop col 6-12 top: Identity & Clickable Rating */}
          <div className="order-1 flex flex-col gap-1.5 lg:order-2 lg:col-span-7 lg:pl-4">
            <span className="break-words font-mono text-[11px] leading-snug text-secondary sm:text-mono-sm">
              {activeLabel}
            </span>
            <h1 className="font-headline text-[1.45rem] leading-tight text-balance text-on-surface sm:text-headline-lg-mobile lg:text-headline-lg">
              {product.name}
            </h1>
            {product.ratingCount > 0 ? (
              <a
                href="#reviews"
                className="inline-flex w-fit items-center gap-1.5 rounded font-label text-label-sm text-on-surface hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                aria-label={`Rated ${product.ratingAvg.toFixed(1)} out of 5 based on ${product.ratingCount} reviews. Jump to reviews.`}
              >
                <Stars value={product.ratingAvg} />
                <span className="font-mono text-mono-sm font-medium tabular-nums">
                  {product.ratingAvg.toFixed(1)}
                </span>
                <span className="text-on-surface-variant underline decoration-outline-variant underline-offset-2">
                  ({product.ratingCount} {product.ratingCount === 1 ? "review" : "reviews"})
                </span>
              </a>
            ) : (
              <a
                href="#reviews"
                className="w-fit font-label text-label-sm text-on-surface-variant hover:text-primary"
              >
                No reviews yet
              </a>
            )}
          </div>

          {/* Mobile order 3 / Desktop col 6-12 bottom: Dynamic Price, Variant Selector, Purchase Box, Details */}
          <div className="order-3 flex flex-col gap-gutter-md lg:order-3 lg:col-span-7 lg:pl-4">
            <PdpVariantPurchase
              baseProduct={toCard(product)}
              variants={product.variants}
              freeShippingThreshold={freeShippingThreshold}
              codEligible={product.codEligible !== false}
              offerTitle={offers[0]?.title}
              offerCouponCode={offers[0]?.couponCode}
            />

            <div className="flex flex-wrap items-center gap-2">
              <WishlistButton productId={product.id} label />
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
              <span className="rounded-md border border-outline-variant bg-surface-lowest px-2.5 py-1 font-label text-label-sm text-on-surface/80">
                Secure checkout
              </span>
            </div>

            <p className="font-body text-body-lg text-pretty text-on-surface-variant">
              {product.concernLine}
            </p>

            <div className="grid grid-cols-2 gap-gutter-sm md:grid-cols-3">
              {[
                { label: "Product type", value: categoryName(product.category) },
                {
                  label: "Suitable for",
                  value: product.skinTypes.length ? product.skinTypes.join(", ") : "See details",
                },
                {
                  label: "Key ingredients",
                  value: product.ingredients
                    .slice(0, 3)
                    .map((item) => item.name)
                    .join(", "),
                },
                {
                  label: "Net quantity",
                  value:
                    product.size?.trim() ||
                    (product.quantity && product.measurementUnit
                      ? `${product.quantity} ${product.measurementUnit}`
                      : "—"),
                },
                {
                  label: "Form",
                  value: CATEGORY_FORM[product.category] ?? categoryName(product.category),
                },
                {
                  label: "Skin concern",
                  value: primaryConcern?.name ?? "Everyday care",
                },
              ].map((spec) => (
                <div
                  key={spec.label}
                  className="rounded-lg border border-outline-variant bg-surface-low p-2.5 sm:p-3"
                >
                  <p className="font-label text-label-sm text-on-surface-variant">{spec.label}</p>
                  <p className="mt-0.5 line-clamp-2 font-mono text-mono-sm text-on-surface sm:text-mono-md">
                    {spec.value}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="page py-section-md">
        <div className="grid gap-gutter-xl lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="font-mono text-mono-sm text-secondary">ABOUT THE PRODUCT</p>
            <h2 className="mt-2 font-headline text-[1.35rem] leading-snug text-on-surface sm:text-[1.55rem]">
              A little more care for your everyday routine.
            </h2>
            <p className="mt-4 font-body text-body-md text-pretty text-on-surface-variant">
              {product.description}
            </p>
            <p className="mt-3 font-body text-body-md text-pretty text-on-surface-variant">
              Whether you are refreshing your existing routine or exploring something new, discover
              how {product.name} can complement your everyday skincare choices.
            </p>
          </div>
          <div className="lg:col-span-5">
            <p className="font-mono text-mono-sm text-secondary">WHY YOU&apos;LL LOVE IT</p>
            <h2 className="mt-2 font-title text-title-lg text-on-surface">Key points</h2>
            <ul className="mt-4 space-y-3">
              {product.ingredients.slice(0, 4).map((item) => (
                <li key={item.name} className="border-t border-outline-variant pt-3">
                  <p className="font-label text-label-lg text-on-surface">
                    {item.concentration} {item.name}
                  </p>
                  <p className="mt-1 font-body text-sm text-on-surface-variant">{item.benefit}</p>
                </li>
              ))}
            </ul>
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
              <span className="font-mono text-mono-sm text-secondary">PRODUCT DETAILS</span>
              <h2 className="mt-1 font-title text-title-lg text-on-surface">What to know</h2>
            </div>
            <dl className="space-y-3 font-body text-sm text-on-surface-variant">
              <div>
                <dt className="font-label text-label-sm text-on-surface">Directions</dt>
                <dd className="mt-1">{product.howToUse}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface">When to use</dt>
                <dd className="mt-1">{product.whenToUse}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface">Net quantity</dt>
                <dd className="mt-1">
                  {product.size?.trim() ||
                    (product.quantity && product.measurementUnit
                      ? `${product.quantity} ${product.measurementUnit}`
                      : "—")}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface">SKU</dt>
                <dd className="mt-1">{product.sku || "—"}</dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface">Ingredients</dt>
                <dd className="mt-1">
                  {product.ingredients
                    .map((item) => `${item.name} (${item.concentration})`)
                    .join(" · ")}
                </dd>
              </div>
              <div>
                <dt className="font-label text-label-sm text-on-surface">
                  Manufacturer &amp; marketer
                </dt>
                <dd className="mt-1">
                  Refer to the product packaging for manufacturer, marketer, batch, shelf life,
                  country of origin, warnings and storage instructions.
                </dd>
              </div>
            </dl>
            {product.benefits?.length ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <p className="font-label text-label-sm text-secondary">Benefits</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 font-body text-body-md text-on-surface-variant">
                  {product.benefits.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ) : null}
            {product.fullIngredients ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <p className="font-label text-label-sm text-secondary">Full ingredient list</p>
                <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
                  {product.fullIngredients}
                </p>
              </div>
            ) : null}
            {product.precautions ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <p className="font-label text-label-sm text-secondary">Precautions</p>
                <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
                  {product.precautions}
                </p>
              </div>
            ) : null}
            {product.variants?.length ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <p className="font-label text-label-sm text-secondary">Variants</p>
                <ul className="mt-2 space-y-1 font-body text-body-md text-on-surface-variant">
                  {product.variants.filter((item) => item.active).map((item) => (
                    <li key={item.id}>
                      {item.name}
                      {item.size ? ` · ${item.size}` : ""}
                      {` · ${item.stock} in stock`}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
            {product.doctorNote ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <p className="font-label text-label-sm text-secondary">Care note</p>
                <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
                  “{product.doctorNote}”
                </p>
              </div>
            ) : null}
            {product.ratingCount > 0 ? (
              <div className="border-t border-outline-variant pt-gutter-md">
                <Stars value={product.ratingAvg} count={product.ratingCount} />
              </div>
            ) : null}
          </article>
        </div>
      </section>

      <section className="border-y border-outline-variant bg-surface-low">
        <div className="page max-w-3xl py-section-md">
          <p className="font-mono text-mono-sm text-secondary">FAQ</p>
          <h2 className="mt-2 font-headline text-[1.35rem] text-on-surface sm:text-[1.55rem]">
            Common questions
          </h2>
          <div className="mt-6 divide-y divide-outline-variant border-y border-outline-variant">
            {(product.faqs?.length
              ? product.faqs.map((item) => ({ q: item.question, a: item.answer }))
              : [
                  {
                    q: "Is this product suitable for all skin types?",
                    a: "Please refer to the product description and ingredient information to determine whether it is suitable for your skin type. Individual experiences may vary.",
                  },
                  {
                    q: "How often should I use this product?",
                    a: "Follow the usage instructions provided on this page and on the product packaging.",
                  },
                  {
                    q: "Can I use it with other skincare products?",
                    a: "Compatibility depends on the ingredients and your existing routine. Review the product instructions before combining products.",
                  },
                  {
                    q: "When should I expect results?",
                    a: "Results vary depending on the product, individual skin characteristics and consistency of use. Avoid expecting guaranteed outcomes.",
                  },
                ]
            ).map((item) => (
              <details key={item.q} className="group py-4">
                <summary className="cursor-pointer list-none font-label text-label-lg text-on-surface marker:content-none">
                  <span className="flex items-center justify-between gap-3">
                    {item.q}
                    <span className="material-symbols-outlined text-on-surface-variant transition group-open:rotate-180" aria-hidden="true">
                      expand_more
                    </span>
                  </span>
                </summary>
                <p className="mt-2 font-body text-body-md text-on-surface-variant">{item.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {pairs.length > 0 ? (
        <section className="page py-section-md">
          <div className="mb-gutter-lg">
            <h2 className="font-headline text-headline-md text-on-surface">
              Complete your skincare routine.
            </h2>
            <p className="font-body text-body-md text-on-surface-variant">
              Explore other skincare essentials that may complement your product selection.
            </p>
          </div>
          <div className="grid grid-cols-1 items-stretch gap-gutter-lg md:grid-cols-2">
            {pairs.map((item, index) => (
              <article
                key={item.id}
                className="flex h-full flex-col justify-between rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-gutter-lg">
                  <div className="relative h-24 w-full shrink-0 overflow-hidden rounded-lg bg-surface-lowest sm:w-28">
                    <ProductMedia
                      src={item.imageUrl || item.images?.[0]?.url}
                      alt={item.name}
                      accent={item.accent}
                      mark={item.mark}
                      category={item.category}
                      fallbackSize={72}
                      sizes="112px"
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
                      {inr(item.price ?? 0)}
                    </p>
                  </div>
                  <span className="hidden shrink-0 font-mono text-mono-md tabular-nums text-on-surface sm:inline">
                    {inr(item.price ?? 0)}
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

      <section id="reviews" className="scroll-mt-28 border-t border-outline-variant bg-surface-low py-section-md">
        <div className="page">
          <span className="font-mono text-mono-sm text-secondary">REVIEWS</span>
          <h2 className="mt-2 font-headline text-headline-md text-on-surface">
            Customer reviews ({reviewPayload.ratingCount || product.reviews.length})
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <ReviewsList
              productSlug={product.slug}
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
                createdAt: review.createdAt ? new Date(review.createdAt).toISOString() : undefined,
              }))}
            />
            <ReviewForm productId={product.id} />
          </div>
        </div>
      </section>

      {pairs.length > 0 ? (
        <section className="page py-section-md">
          <span className="font-mono text-mono-sm text-secondary">RELATED PRODUCTS</span>
          <h2 className="mt-2 font-headline text-headline-md text-on-surface">
            More from the collection
          </h2>
          <div className="mt-8 grid grid-cols-2 items-stretch gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {pairs.map((item) => (
              <ProductCard key={item.id} product={toCard(item)} />
            ))}
          </div>
        </section>
      ) : null}

      <RecentlyViewed products={allActiveCards} excludeSlug={product.slug} />
    </div>
  );
}
