import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { HeroPromotions } from "@/components/home/hero-promotions";
import { LandingCatalog, type LandingProduct } from "@/components/home/landing-catalog";
import { LandingCategories } from "@/components/home/landing-categories";
import { LandingCombos, type LandingKit } from "@/components/home/landing-combos";
import { LandingDoctors } from "@/components/home/landing-doctors";
import { LandingGallery } from "@/components/home/landing-gallery";
import { LandingIngredients } from "@/components/home/landing-ingredients";
import { LandingNewsletter } from "@/components/home/landing-newsletter";
import { LandingPromo } from "@/components/home/landing-promo";
import { LandingRoutine } from "@/components/home/landing-routine";
import {
  LandingTestimonials,
  type LandingReview,
} from "@/components/home/landing-testimonials";
import { SectionHeading } from "@/components/home/section-heading";
import { Reveal } from "@/components/site/reveal";
import { BUNDLES } from "@/lib/bundles";
import { toCard } from "@/lib/dto";
import type { BagItem } from "@/components/cart/cart-context";
import type { Product } from "@/lib/types";
import { listActiveOffers, listProducts, listReviewsForSlug } from "@/server/data";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravia.life";

export const metadata: Metadata = {
  title: {
    absolute: "Seravia Lifesciences | Discover Thoughtful Skincare Essentials",
  },
  description:
    "Explore Seravia Lifesciences for thoughtfully selected skincare essentials. Discover skincare products designed to complement your everyday beauty and self-care routine.",
  alternates: { canonical: siteUrl },
  openGraph: {
    title: "Seravia Lifesciences | Discover Thoughtful Skincare Essentials",
    description:
      "Explore Seravia Lifesciences for thoughtfully selected skincare essentials designed for everyday beauty and self-care.",
    url: siteUrl,
  },
  keywords: [
    "Seravia Lifesciences",
    "Skincare products online",
    "Everyday skincare essentials",
    "Face care products",
    "Skincare online India",
  ],
};

const differencePoints = [
  {
    n: "01",
    title: "Thoughtful Skincare",
    copy: "A considered approach to skincare, focused on products that serve a meaningful purpose in your routine.",
  },
  {
    n: "02",
    title: "Quality-Focused Approach",
    copy: "We value attention to quality and consistency throughout the skincare experience.",
  },
  {
    n: "03",
    title: "Customer-First Experience",
    copy: "Your experience matters. From product discovery to delivery, we aim to make every interaction seamless.",
  },
  {
    n: "04",
    title: "Transparent Information",
    copy: "Clear product information and easy shopping help you make choices with confidence.",
  },
] as const;

function toLanding(product: Product): LandingProduct {
  return {
    ...toCard(product),
    description: product.description,
    concerns: product.concerns,
  };
}

function toBagBase(product: Product): Omit<BagItem, "qty"> {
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

async function homepageReviews(products: Product[]): Promise<LandingReview[]> {
  const rated = products.filter((product) => product.ratingCount > 0).slice(0, 6);
  const batches = await Promise.all(
    rated.map(async (product) => {
      const payload = await listReviewsForSlug(product.slug);
      return payload.reviews.slice(0, 1).map((review) => ({
        id: review.id,
        author: review.author,
        rating: review.rating,
        title: review.title,
        body: review.body,
        productName: product.name,
        productSlug: product.slug,
        verified: review.verified,
      }));
    }),
  );
  return batches.flat();
}

export default async function HomePage() {
  const [products, offers] = await Promise.all([listProducts(), listActiveOffers()]);
  const reviews = await homepageReviews(products);

  const landingProducts = products.map(toLanding);
  const productsBySlug = Object.fromEntries(
    products.map((product) => [product.slug, toBagBase(product)]),
  );
  const cardsBySlug = new Map(products.map((product) => [product.slug, toCard(product)]));
  const kits: LandingKit[] = BUNDLES.map((bundle) => ({
    slug: bundle.slug,
    name: bundle.name,
    tagline: bundle.tagline,
    whenToUse: bundle.whenToUse,
    products: bundle.productSlugs
      .map((slug) => cardsBySlug.get(slug))
      .filter((item): item is NonNullable<typeof item> => Boolean(item)),
  })).filter((kit) => kit.products.length > 0);

  const orgLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "Seravia Lifesciences",
    url: siteUrl,
    logo: `${siteUrl}/brand/seravia-logo.png`,
    description:
      "Thoughtfully selected skincare essentials designed to complement everyday beauty and self-care.",
  };
  const websiteLd = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: "Seravia Lifesciences",
    url: siteUrl,
    potentialAction: {
      "@type": "SearchAction",
      target: `${siteUrl}/search?q={search_term_string}`,
      "query-input": "required name=search_term_string",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteLd) }}
      />

      <HeroPromotions initialOffers={offers} />

      <div className="border-y border-outline-variant bg-surface-lowest">
        <div className="page flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-md">
          <p className="font-label text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
            Named actives · Clear guidance · Everyday wear
          </p>
          <p className="font-label text-[11px] uppercase tracking-[0.16em] text-on-surface-variant">
            Quality · Care · Everyday beauty
          </p>
        </div>
      </div>

      <LandingCategories />
      <LandingCatalog products={landingProducts} />
      <LandingCombos kits={kits} />

      <section id="difference" className="page py-section-md">
        <Reveal>
          <SectionHeading
            kicker="Why choose Seravia"
            title="The Seravia difference."
            copy="We believe confidence comes from knowing what you choose for your skin. Every part of the Seravia experience is guided by thoughtful skincare and customer trust."
          />
        </Reveal>
        <Reveal delayMs={60}>
          <div className="seravia-stagger grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {differencePoints.map((point) => (
              <article key={point.n} className="card p-5">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                  {point.n}
                </span>
                <h3 className="mt-3 font-title text-[1.05rem] text-on-surface sm:text-title-lg">
                  {point.title}
                </h3>
                <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                  {point.copy}
                </p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <LandingIngredients products={products} />

      <Reveal>
        <LandingRoutine productsBySlug={productsBySlug} />
      </Reveal>

      <section id="philosophy" className="border-y border-outline-variant bg-surface-low">
        <div className="page py-section-md">
          <Reveal>
            <div className="grid grid-cols-1 items-center gap-gutter-xl lg:grid-cols-12">
              <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-surface-container lg:col-span-5 lg:aspect-[4/4.6]">
                <Image
                  src="/stitch/storefront/image_7.png"
                  alt="Seravia brand philosophy"
                  fill
                  sizes="(min-width: 1024px) 40vw, 100vw"
                  className="object-cover object-[center_18%]"
                />
              </div>
              <div className="lg:col-span-7 lg:pl-6">
                <p className="section-kicker">Our philosophy</p>
                <h2 className="section-title">Good skincare begins with understanding.</h2>
                <p className="section-copy">
                  Every skin journey is different. Your routine should reflect your
                  skin&apos;s individual needs, lifestyle and preferences.
                </p>
                <p className="section-copy">
                  At Seravia Lifesciences, we believe in making skincare more
                  approachable through thoughtful choices, meaningful product
                  experiences and a commitment to customer awareness. No
                  unnecessary complexity. Just a more considered approach to
                  everyday skincare.
                </p>
                <Link href="/about" className="btn mt-6">
                  Discover our story
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <Reveal delayMs={80}>
        <LandingDoctors />
      </Reveal>

      <LandingTestimonials reviews={reviews} />
      <LandingPromo />
      <LandingGallery />

      <section id="newsletter" className="border-y border-outline-variant bg-surface-low">
        <div className="page py-section-md">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="section-kicker">Stay in touch</p>
              <h2 className="section-title">A little more care in your inbox.</h2>
              <p className="section-copy mx-auto">
                Be the first to discover new launches, skincare insights, product
                updates and exclusive offers from Seravia Lifesciences.
              </p>
              <div className="mt-2 flex justify-center">
                <LandingNewsletter idPrefix="home-newsletter" />
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
