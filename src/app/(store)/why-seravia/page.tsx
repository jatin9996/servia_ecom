import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Why Seravia",
  description:
    "Why Seravia Lifesciences — thoughtful skincare, clear information and a genuine commitment to customers.",
};

const pillars = [
  {
    n: "01",
    title: "Customer-Centred Thinking",
    copy: "We believe understanding customer needs is essential to creating a meaningful skincare experience.",
  },
  {
    n: "02",
    title: "Attention to Quality",
    copy: "We value consistency, product information and quality-focused practices.",
  },
  {
    n: "03",
    title: "Informed Choices",
    copy: "We believe customers should have access to clear product information to make decisions with confidence.",
  },
  {
    n: "04",
    title: "Everyday Simplicity",
    copy: "We want skincare to feel approachable, understandable and easy to incorporate into daily life.",
  },
] as const;

export default async function WhySeraviaPage() {
  const cms = await getPublishedPage("why-seravia");
  if (cms && cms.body) {
    return (
      <article className="page max-w-3xl py-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">WHY SERAVIA</span>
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
            <p className="font-mono text-mono-sm text-secondary">WHY SERAVIA</p>
            <h1 className="mt-3 font-headline text-headline-lg-mobile leading-tight text-balance text-on-surface lg:text-headline-lg">
              Why Seravia? Because your skincare choices matter.
            </h1>
            <p className="mt-5 max-w-2xl font-body text-body-md text-pretty text-on-surface-variant sm:text-body-lg">
              Choosing skincare is a personal decision. We believe that experience should be built
              around thoughtful products, clear information and a genuine commitment to customers.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="page max-w-4xl py-section-md">
        <Reveal>
          <h2 className="font-headline text-[1.45rem] leading-snug text-on-surface sm:text-[1.75rem]">
            A brand built around thoughtful skincare.
          </h2>
        </Reveal>
        <Reveal delayMs={60}>
          <div className="seravia-stagger mt-8 grid gap-6 sm:grid-cols-2">
            {pillars.map((item) => (
              <article key={item.n} className="border-t border-outline-variant pt-4">
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">
                  {item.n}
                </span>
                <h3 className="mt-2 font-title text-title-lg text-on-surface">{item.title}</h3>
                <p className="mt-2 font-body text-body-md text-pretty text-on-surface-variant">
                  {item.copy}
                </p>
              </article>
            ))}
          </div>
        </Reveal>
      </section>

      <section className="page max-w-4xl pb-section-md">
        <Reveal>
          <div className="rounded-xl border border-primary bg-primary p-gutter-xl text-primary-on">
            <p className="font-mono text-mono-sm text-primary-on/70">{BRAND.tagline.toUpperCase()}</p>
            <h2 className="mt-2 font-headline text-headline-md">
              More than a purchase. A relationship built on trust.
            </h2>
            <p className="mt-4 max-w-xl font-body text-body-md text-primary-on/85">
              At Seravia Lifesciences, we want every customer interaction to reflect the care and
              attention that define our brand. Discover a skincare experience where your choices
              matter.
            </p>
            <Link
              href="/shop"
              className="btn mt-6 bg-surface-lowest text-primary hover:bg-surface-low"
            >
              Shop Seravia
            </Link>
          </div>
        </Reveal>
      </section>
    </article>
  );
}
