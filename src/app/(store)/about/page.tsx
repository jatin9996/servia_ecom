import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "Get to know Seravia Lifesciences — a thoughtful, quality-focused approach to everyday skincare and customer confidence.",
};

const commitments = [
  {
    title: "Quality",
    copy: "We value attention to quality at every stage of the customer experience.",
  },
  {
    title: "Trust",
    copy: "We believe honest communication is the foundation of lasting relationships.",
  },
  {
    title: "Care",
    copy: "We understand that skincare choices deserve attention and consideration.",
  },
  {
    title: "Customer Experience",
    copy: "We aim to make discovering and purchasing skincare convenient and enjoyable.",
  },
  {
    title: "Continuous Improvement",
    copy: "We believe a strong brand grows by listening, learning and improving.",
  },
] as const;

export default async function AboutPage() {
  const cms = await getPublishedPage("about");
  if (cms && cms.body) {
    return (
      <article className="page max-w-3xl py-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">ABOUT</span>
        <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
          {cms.title}
        </h1>
        <div className="mt-8 space-y-4 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl font-body text-body-md leading-relaxed text-on-surface/85">
          <CmsPageBody page={cms} />
        </div>
      </article>
    );
  }
  return (
    <article>
      <section className="border-b border-outline-variant bg-surface-low">
        <div className="page max-w-4xl py-gutter-xl">
          <Reveal>
            <p className="font-mono text-mono-sm text-secondary">{BRAND.name.toUpperCase()}</p>
            <h1 className="mt-3 font-headline text-headline-lg-mobile leading-tight text-balance text-on-surface lg:text-headline-lg">
              A thoughtful approach to skincare. A commitment to confidence.
            </h1>
            <p className="mt-5 max-w-2xl font-body text-body-md text-pretty text-on-surface-variant sm:text-body-lg">
              At Seravia Lifesciences, we believe skincare is more than a routine. It is a personal
              journey built around care, consistency and confidence.
            </p>
            <p className="mt-3 max-w-2xl font-body text-body-md text-pretty text-on-surface-variant sm:text-body-lg">
              We are here to make everyday skincare more thoughtful, approachable and meaningful.
            </p>
            <Link href="/shop" className="btn mt-7">
              Explore our collection
            </Link>
          </Reveal>
        </div>
      </section>

      <section className="page max-w-4xl py-section-md">
        <Reveal>
          <h2 className="font-headline text-[1.45rem] leading-snug text-on-surface sm:text-[1.75rem]">
            Getting to know Seravia Lifesciences
          </h2>
          <div className="mt-5 space-y-4 font-body text-body-md text-pretty text-on-surface-variant">
            <p>
              Seravia Lifesciences is a skincare-focused brand built around a simple belief: everyone
              deserves a thoughtful approach to caring for their skin.
            </p>
            <p>
              We understand that skincare is personal. Every individual has different preferences,
              concerns and routines. That is why we believe choosing skincare should be an informed
              and comfortable experience.
            </p>
            <p>
              Our focus is on bringing customers a considered skincare experience through product
              quality, clear information and a commitment to customer satisfaction.
            </p>
            <p>
              We aspire to build a brand that people can approach with confidence, return to with
              trust and make a part of their everyday skincare journey.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-outline-variant bg-surface-low">
        <div className="page max-w-4xl grid gap-gutter-xl py-section-md md:grid-cols-2">
          <Reveal>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
              Our vision
            </p>
            <h2 className="mt-2 font-headline text-[1.35rem] leading-snug text-on-surface sm:text-[1.55rem]">
              Our vision
            </h2>
            <p className="mt-3 font-body text-body-md text-pretty text-on-surface-variant">
              To become a trusted name in everyday skincare by making quality-focused skincare
              experiences more accessible, understandable and meaningful.
            </p>
            <p className="mt-3 font-body text-body-md text-pretty text-on-surface-variant">
              We envision a future where skincare choices are guided by awareness, confidence and a
              genuine understanding of individual skin needs.
            </p>
          </Reveal>
          <Reveal delayMs={80}>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary sm:text-mono-sm">
              Our mission
            </p>
            <h2 className="mt-2 font-headline text-[1.35rem] leading-snug text-on-surface sm:text-[1.55rem]">
              Our mission
            </h2>
            <p className="mt-3 font-body text-body-md text-pretty text-on-surface-variant">
              Our mission is to make skincare a more thoughtful part of everyday life.
            </p>
            <p className="mt-3 font-body text-body-md text-pretty text-on-surface-variant">
              We aim to achieve this through carefully considered products, transparent
              communication, a customer-first approach and a continuous commitment to improving the
              shopping and skincare experience.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="page max-w-4xl py-section-md">
        <Reveal>
          <h2 className="font-headline text-[1.45rem] leading-snug text-balance text-on-surface sm:text-[1.75rem]">
            Skincare should be personal. Confidence should be everyday.
          </h2>
          <div className="mt-5 space-y-4 font-body text-body-md text-pretty text-on-surface-variant">
            <p>We believe there is no single skincare routine that works for everyone.</p>
            <p>
              Understanding your skin, choosing suitable products and maintaining consistency are
              important parts of a meaningful skincare journey.
            </p>
            <p>
              At Seravia, we encourage informed choices over unnecessary complexity. Our philosophy
              is centred on thoughtful skincare, individual preferences and the confidence that comes
              from caring for yourself.
            </p>
          </div>
        </Reveal>
      </section>

      <section className="border-y border-outline-variant bg-surface-low">
        <div className="page max-w-4xl py-section-md">
          <Reveal>
            <h2 className="font-headline text-[1.45rem] leading-snug text-on-surface sm:text-[1.75rem]">
              What we stand for
            </h2>
          </Reveal>
          <Reveal delayMs={60}>
            <div className="seravia-stagger mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {commitments.map((item, index) => (
                <article
                  key={item.title}
                  className="border-t border-outline-variant pt-4"
                >
                  <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-2 font-title text-title-lg text-on-surface">{item.title}</h3>
                  <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                    {item.copy}
                  </p>
                </article>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <section className="page max-w-4xl py-section-md">
        <Reveal>
          <div className="rounded-xl border border-primary bg-primary p-gutter-xl text-primary-on">
            <p className="font-mono text-mono-sm text-primary-on/70">{BRAND.tagline.toUpperCase()}</p>
            <h2 className="mt-2 font-headline text-headline-md">Discover the Seravia way.</h2>
            <p className="mt-4 max-w-xl font-body text-body-md text-primary-on/85">
              Your skin deserves attention. Your routine deserves thought. And your skincare choices
              deserve confidence.
            </p>
            <p className="mt-3 font-body text-body-md text-primary-on/85">
              Welcome to Seravia Lifesciences.
            </p>
            <Link
              href="/shop"
              className="btn mt-6 bg-surface-lowest text-primary hover:bg-surface-low"
            >
              Shop now
            </Link>
          </div>
        </Reveal>
      </section>
    </article>
  );
}
