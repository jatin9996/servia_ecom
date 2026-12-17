import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { store } from "@/lib/store";
import { categoryName, concernBySlug } from "@/lib/catalog";
import { FREE_SHIPPING_AT, inr } from "@/lib/pricing";
import { toCard } from "@/lib/dto";
import { ProductGallery } from "@/components/product/gallery";
import { Stars } from "@/components/product/stars";
import { AddToBag } from "@/components/product/add-to-bag";
import { ProductCard } from "@/components/product/card";
import { ReviewForm } from "@/components/product/review-form";
import { ReviewsList } from "@/components/product/reviews-list";
import { IngredientList } from "@/components/product/ingredients";
import { WishlistButton } from "@/components/product/wishlist-button";
import { StickyBuyBar } from "@/components/product/sticky-buy";
import { RecentlyViewed, RecordViewed } from "@/components/product/recently-viewed";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const product = store.products.find((item) => item.slug === slug);
  if (!product) return { title: "Formula" };
  return { title: product.name, description: product.concernLine };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const found = store.products.find((item) => item.slug === slug);
  if (!found || !found.active) notFound();

  const product = {
    ...found,
    ingredients: [...found.ingredients].sort((a, b) => a.sort - b.sort),
    reviews: store.reviews
      .filter((review) => review.productId === found.id && review.published)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
  };

  const pairs = store.products.filter(
    (item) => product.pairsWith.includes(item.slug) && item.active
  );
  const allActiveCards = store.products.filter((item) => item.active).map(toCard);

  const savings = Math.max(0, product.mrp - product.price);
  const discountPct =
    product.mrp > product.price ? Math.round((savings / product.mrp) * 100) : 0;

  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravia.life";
  const productLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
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
    <div>
      <RecordViewed slug={product.slug} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productLd) }}
      />
      {/* Breadcrumb */}
      <div className="border-b border-line bg-ivory">
        <nav aria-label="Breadcrumb" className="page flex flex-wrap items-center gap-2 py-3 text-xs text-stone">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/shop" className="hover:text-ink">Shop</Link>
          <span>/</span>
          <Link href={`/shop?category=${product.category}`} className="hover:text-ink">
            {categoryName(product.category)}
          </Link>
          <span>/</span>
          <span className="font-medium text-ink">{product.name}</span>
        </nav>
      </div>

      {/* Main Product Hero */}
      <section className="page py-10 lg:py-14">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.05fr] lg:items-start">
          {/* Gallery Stage */}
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

          {/* Buy Box */}
          <div className="lg:pl-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-sage px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-ivory">
                  {categoryName(product.category)}
                </span>
                <span className="rounded-full border border-line bg-ivory px-3 py-1 text-[11px] font-medium uppercase tracking-[0.14em] text-ink">
                  Use: {product.whenToUse}
                </span>
                {product.badge ? (
                  <span className="rounded-full bg-sand px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-clay">
                    {product.badge}
                  </span>
                ) : null}
              </div>
              <WishlistButton productId={product.id} label />
            </div>

            <h1 className="mt-4 font-serif text-4xl tracking-tight text-ink sm:text-5xl">
              {product.name}
            </h1>
            <p className="mt-2 text-base text-stone">{product.concernLine}</p>

            <div className="mt-4">
              {product.ratingCount > 0 ? (
                <a href="#reviews" className="inline-block hover:opacity-80">
                  <Stars value={product.ratingAvg} count={product.ratingCount} />
                </a>
              ) : (
                <span className="text-xs text-stone">Newly launched clinical formula</span>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-baseline gap-3 border-y border-line py-4">
              <span className="text-3xl font-semibold text-ink">{inr(product.price)}</span>
              {product.mrp > product.price ? (
                <>
                  <span className="text-base text-stone line-through">{inr(product.mrp)}</span>
                  <span className="rounded-full bg-sand px-2.5 py-0.5 text-xs font-semibold text-clay">
                    Save {inr(savings)} ({discountPct}% off)
                  </span>
                </>
              ) : null}
              <span className="ml-auto text-xs text-stone">
                {product.size} · Incl. GST
              </span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-ink/85">{product.description}</p>

            <div className="mt-5 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-stone">
                  Targets:
                </span>
                {product.concerns.map((concernSlug) => {
                  const concern = concernBySlug(concernSlug);
                  return concern ? (
                    <Link
                      key={concernSlug}
                      href={`/concern/${concernSlug}`}
                      className="rounded-md border border-line bg-ivory px-2.5 py-1 text-xs font-medium text-ink transition hover:border-clay"
                    >
                      {concern.name}
                    </Link>
                  ) : null;
                })}
              </div>
              <p className="text-xs text-stone">
                Suited for: <span className="font-medium text-ink">{product.skinTypes.join(" · ")}</span> skin
              </p>
            </div>

            <div className="mt-7 rounded-xl border border-line bg-ivory p-5">
              <AddToBag product={toCard(product)} />
              <p className="mt-3 text-xs text-stone">
                {product.price >= FREE_SHIPPING_AT
                  ? "✓ Qualifies for free express shipping across India."
                  : `Free shipping on orders above ${inr(FREE_SHIPPING_AT)} · Cash on Delivery available.`}
              </p>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-2.5 text-xs sm:grid-cols-4">
              {[
                "Fragrance-free",
                "Dispatched in 24h",
                "7-day returns",
                "UPI & COD ready",
              ].map((badge) => (
                <div
                  key={badge}
                  className="rounded-md border border-line bg-paper px-3 py-2 text-center font-medium text-ink/80"
                >
                  {badge}
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Note & Usage */}
      <section className="border-y border-line bg-ivory py-14">
        <div className="page grid gap-6 lg:grid-cols-2">
          <div className="rounded-xl border border-line bg-paper p-7">
            <p className="eyebrow text-clay">From the founding dermatologist</p>
            <h2 className="mt-2 font-serif text-3xl text-ink">Why this formula exists</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/80">{product.doctorNote}</p>
          </div>
          <div className="rounded-xl border border-line bg-paper p-7">
            <p className="eyebrow text-sage">Application protocol · {product.whenToUse}</p>
            <h2 className="mt-2 font-serif text-3xl text-ink">How to use</h2>
            <p className="mt-4 text-sm leading-relaxed text-ink/80">{product.howToUse}</p>
          </div>
        </div>
      </section>

      {/* Ingredients */}
      <section className="page py-14">
        <div className="max-w-3xl">
          <p className="eyebrow">Full disclosure</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">What is inside, and why</h2>
          <div className="mt-6 rounded-xl border border-line bg-paper px-5">
            <IngredientList
              ingredients={product.ingredients.map((item) => ({
                name: item.name,
                concentration: item.concentration,
                benefit: item.benefit,
              }))}
            />
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="border-t border-line bg-ivory py-14">
        <div className="page">
          <p className="eyebrow">Wear notes</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">
            Customer reviews ({product.reviews.length})
          </h2>
          <div className="mt-6 grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
            <ReviewsList
              ratingAvg={product.ratingAvg}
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
              }))}
            />
            <ReviewForm productId={product.id} />
          </div>
        </div>
      </section>

      {/* Pairs With */}
      {pairs.length > 0 ? (
        <section className="page pb-16 pt-16">
          <p className="eyebrow">Complete the routine</p>
          <h2 className="mt-2 font-serif text-3xl text-ink">Pairs well with</h2>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {pairs.map((item) => (
              <ProductCard key={item.id} product={toCard(item)} />
            ))}
          </div>
        </section>
      ) : null}

      <div className="pb-16 lg:pb-0">
        <RecentlyViewed products={allActiveCards} excludeSlug={product.slug} />
      </div>

      <StickyBuyBar product={toCard(product)} />
    </div>
  );
}
