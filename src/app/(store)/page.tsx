import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { LandingCatalog, type LandingProduct } from "@/components/home/landing-catalog";
import { LandingCategories } from "@/components/home/landing-categories";
import { LandingRoutine } from "@/components/home/landing-routine";
import { LandingDoctors } from "@/components/home/landing-doctors";
import { LandingNewsletter } from "@/components/home/landing-newsletter";
import { Reveal } from "@/components/site/reveal";
import type { BagItem } from "@/components/cart/cart-context";
import type { Product } from "@/lib/types";
import { listProducts } from "@/server/data";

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
    title: "Skincare Made Simple",
    copy: "Clear product information and easy shopping help you make choices with confidence.",
  },
] as const;

const trustPoints = [
  {
    icon: "lock",
    title: "Secure Payments",
    copy: "Shop with confidence through secure payment options.",
  },
  {
    icon: "local_shipping",
    title: "Convenient Delivery",
    copy: "Get your skincare essentials delivered to your doorstep.",
  },
  {
    icon: "shopping_bag",
    title: "Easy Ordering",
    copy: "A smooth and convenient online shopping experience.",
  },
  {
    icon: "support_agent",
    title: "Customer Support",
    copy: "We're here to help with your questions and concerns.",
  },
] as const;

function toLanding(product: Product): LandingProduct {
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

export default async function HomePage() {
  const products = await listProducts();

  const landingProducts = products.map(toLanding);
  const productsBySlug = Object.fromEntries(
    products.map((product) => [product.slug, toBagBase(product)]),
  );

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

      <section className="relative isolate min-h-[min(72svh,36rem)] w-full overflow-hidden bg-primary sm:min-h-[min(78svh,42rem)]">
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          <Image
            src="/stitch/storefront/image_1.png"
            alt=""
            fill
            priority
            sizes="100vw"
            className="seravia-hero-media object-cover object-[center_30%] sm:object-center"
          />
        </div>
        <div
          className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-primary/40"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-primary/80 via-primary/25 to-primary/30"
          aria-hidden="true"
        />

        <div className="page relative z-10 flex min-h-[min(72svh,36rem)] flex-col justify-end pb-8 pt-20 sm:min-h-[min(78svh,42rem)] sm:pb-12 sm:pt-24">
          <div className="max-w-xl text-primary-on">
            <div className="seravia-hero-rise">
              <Image
                src="/brand/seravia-logo.png"
                alt="Seravia Lifesciences"
                width={220}
                height={160}
                priority
                className="h-auto w-[9.5rem] brightness-0 invert sm:w-[12rem] lg:w-[13.5rem]"
              />
            </div>
            <p className="seravia-hero-rise seravia-hero-rise-delay mt-4 font-mono text-[10px] uppercase tracking-[0.18em] text-primary-on/70 sm:text-mono-sm">
              The art of thoughtful skincare
            </p>
            <h1 className="seravia-hero-rise seravia-hero-rise-delay mt-2 max-w-md font-headline text-[1.5rem] leading-snug tracking-tight text-balance text-primary-on/95 sm:text-[1.85rem] sm:leading-snug lg:text-[2.1rem]">
              Skincare that understands your skin.
            </h1>
            <p className="seravia-hero-rise seravia-hero-rise-delay-2 mt-3 max-w-sm font-body text-[0.95rem] leading-relaxed text-pretty text-primary-on/75 sm:text-body-md">
              Discover thoughtfully crafted skincare designed to make caring for
              your skin feel effortless, enjoyable and meaningful.
            </p>
            <div className="seravia-hero-rise seravia-hero-rise-delay-2 mt-5 flex flex-col gap-2.5 sm:mt-6 sm:flex-row sm:items-center sm:gap-3">
              <Link
                href="#catalog"
                className="inline-flex w-full items-center justify-center rounded bg-surface-lowest px-5 py-2.5 font-label text-label-sm text-primary transition-colors duration-state-change hover:bg-surface-low sm:w-auto sm:text-label-lg"
              >
                Shop all products
              </Link>
              <Link
                href="#categories"
                className="inline-flex w-full items-center justify-center rounded border border-primary-on/35 px-5 py-2.5 font-label text-label-sm text-primary-on transition-colors duration-state-change hover:border-primary-on hover:bg-primary-on/10 sm:w-auto sm:text-label-lg"
              >
                Explore our collection
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="seravia-climate-strip border-y border-outline-variant bg-surface-low">
        <div className="page flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-md">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-on-surface-variant sm:text-mono-sm">
            Your skin · Your ritual · Your Seravia
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-secondary sm:text-mono-sm">
            Quality · Care · Everyday beauty
          </p>
        </div>
      </div>

      <section id="brand" className="page py-section-md">
        <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
              Seravia Lifesciences
            </p>
            <h2 className="mt-2 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
              More than skincare. A commitment to your skin.
            </h2>
            <p className="mt-4 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
              At Seravia Lifesciences, we believe skincare should be more than a
              daily routine. It should be an experience built around
              understanding your skin and choosing products with care.
            </p>
            <p className="mt-3 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
              Our approach brings together thoughtful product selection,
              quality-focused standards and a passion for helping people feel
              confident in their skin. Because beautiful skincare begins with
              making informed choices.
            </p>
          </div>
        </Reveal>
      </section>

      <LandingCategories />
      <LandingCatalog products={landingProducts} />

      <section id="difference" className="border-y border-outline-variant bg-surface-low">
        <div className="page py-section-md">
          <Reveal>
            <div className="mb-8 max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
                Why choose Seravia
              </p>
              <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
                The Seravia difference.
              </h2>
              <p className="mt-2 max-w-xl font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                We believe confidence comes from knowing what you choose for
                your skin. Every part of the Seravia experience is guided by our
                commitment to thoughtful skincare and customer trust.
              </p>
            </div>
          </Reveal>
          <Reveal delayMs={60}>
            <div className="seravia-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {differencePoints.map((point) => (
                <article key={point.n} className="flex flex-col gap-2 border-t border-outline-variant pt-4">
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                    {point.n}
                  </span>
                  <h3 className="font-title text-[1.05rem] text-on-surface sm:text-title-lg">
                    {point.title}
                  </h3>
                  <p className="font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                    {point.copy}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section id="philosophy" className="page py-section-md">
        <Reveal>
          <div className="grid grid-cols-1 items-end gap-gutter-xl lg:grid-cols-12">
            <div className="lg:col-span-7">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
                Our philosophy
              </p>
              <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
                Good skincare begins with understanding.
              </h2>
              <p className="mt-4 max-w-xl font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                Every skin journey is different. Your routine should reflect your
                skin&apos;s individual needs, lifestyle and preferences.
              </p>
              <p className="mt-3 max-w-xl font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                At Seravia Lifesciences, we believe in making skincare more
                approachable through thoughtful choices, meaningful product
                experiences and a commitment to customer awareness. No
                unnecessary complexity. Just a more considered approach to
                everyday skincare.
              </p>
            </div>
            <div className="lg:col-span-5 lg:pb-1">
              <Link
                href="/about"
                className="inline-flex items-center justify-center rounded bg-primary px-5 py-2.5 font-label text-label-sm text-primary-on transition-colors duration-state-change hover:bg-primary-container sm:text-label-lg"
              >
                Discover our story
              </Link>
            </div>
          </div>
        </Reveal>
      </section>

      <section id="everyday" className="border-y border-outline-variant bg-surface-low">
        <div className="page py-section-md">
          <Reveal>
            <div className="mb-8 max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
                Skincare for every day
              </p>
              <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
                Make every day a good skin day.
              </h2>
              <p className="mt-2 max-w-xl font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                From your first morning cleanse to your evening skincare ritual,
                the little moments of care can make a difference in how you feel.
                Discover products that fit naturally into your routine and make
                looking after your skin something to look forward to.
              </p>
              <Link
                href="#regimen"
                className="mt-5 inline-flex items-center font-label text-label-lg text-primary underline underline-offset-4 hover:text-primary-container"
              >
                Build your skincare routine →
              </Link>
            </div>
          </Reveal>
        </div>
      </section>

      <Reveal>
        <LandingRoutine productsBySlug={productsBySlug} />
      </Reveal>
      <Reveal delayMs={80}>
        <LandingDoctors />
      </Reveal>

      <section id="trust" className="page py-section-md">
        <Reveal>
          <div className="mb-8 max-w-2xl">
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
              Shopping with Seravia
            </p>
            <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
              A better way to shop skincare.
            </h2>
          </div>
        </Reveal>
        <Reveal delayMs={60}>
          <div className="seravia-stagger grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {trustPoints.map((point) => (
              <article
                key={point.title}
                className="flex flex-col gap-2 border-t border-outline-variant pt-4"
              >
                <span
                  className="material-symbols-outlined text-[1.35rem] text-secondary"
                  aria-hidden="true"
                >
                  {point.icon}
                </span>
                <h3 className="font-title text-[1.05rem] text-on-surface sm:text-title-lg">
                  {point.title}
                </h3>
                <p className="font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                  {point.copy}
                </p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section id="newsletter" className="border-y border-outline-variant bg-surface-low">
        <div className="page py-section-md">
          <Reveal>
            <div className="max-w-2xl">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
                Stay in touch
              </p>
              <h2 className="mt-1.5 font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
                A little more care in your inbox.
              </h2>
              <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                Be the first to discover new launches, skincare insights, product
                updates and exclusive offers from Seravia Lifesciences.
              </p>
              <LandingNewsletter />
            </div>
          </Reveal>
        </div>
      </section>

      <section id="start" className="page py-section-md">
        <Reveal>
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <h2 className="font-headline text-[1.5rem] leading-snug text-balance text-on-surface sm:text-[1.85rem] lg:text-[2rem]">
              Your skincare journey starts here.
            </h2>
            <p className="mt-3 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
              Discover a more thoughtful approach to everyday skincare. Find the
              products that complement your routine and make every step of
              self-care count.
            </p>
            <Link
              href="/shop"
              className="mt-6 inline-flex items-center justify-center rounded bg-primary px-6 py-3 font-label text-label-sm text-primary-on transition-colors duration-state-change hover:bg-primary-container sm:text-label-lg"
            >
              Shop the collection
            </Link>
          </div>
        </Reveal>
      </section>
    </>
  );
}
