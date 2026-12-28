import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/site/reveal";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Skincare Guide",
  description:
    "The Seravia Skincare Journal — everyday routines, ingredient awareness and thoughtful insights to help you make informed skincare choices.",
};

const categories = [
  "Skincare Basics",
  "Understanding Ingredients",
  "Daily Skincare Routines",
  "Face Care",
  "Body Care",
  "Skincare Myths",
  "Product Education",
] as const;

const articles = [
  {
    slug: "simple-routine",
    title: "How to Build a Simple Skincare Routine",
    focus: "Basic morning and evening routines",
    category: "Daily Skincare Routines",
    intro:
      "A good skincare routine doesn't have to be complicated. Understanding your skin and choosing a few suitable products can be a practical starting point. A basic routine generally includes cleansing, moisturising and sun protection during the day. The key is to choose products that suit your individual skin needs, follow their directions and maintain consistency.",
  },
  {
    slug: "skin-type",
    title: "Understanding Your Skin Type",
    focus: "How to identify different skin types",
    category: "Skincare Basics",
    intro:
      "Knowing whether your skin tends to feel oily, dry, combination or sensitive can help you choose products that feel more comfortable day to day. Observe how your skin looks and feels across a typical week — including after cleansing and in different climates — and use that awareness when exploring our collection.",
  },
  {
    slug: "moisturising",
    title: "Why Moisturising Matters",
    focus: "Understanding skin hydration",
    category: "Face Care",
    intro:
      "Moisturisers help support skin comfort by limiting excess water loss and leaving skin feeling more settled. The right texture for you depends on preference, climate and how the rest of your routine feels — lighter fluids for humidity, richer creams when skin feels tight.",
  },
  {
    slug: "ingredients",
    title: "Understanding Common Skincare Ingredients",
    focus: "Ingredient functions and uses",
    category: "Understanding Ingredients",
    intro:
      "Ingredient lists can look dense at first. Start with the named actives on a product page, read how they are intended to be used, and check concentrations when they are disclosed. Clear information makes it easier to decide what belongs in your routine.",
  },
  {
    slug: "sunscreen",
    title: "Sunscreen and Everyday Skin Protection",
    focus: "Understanding sun protection",
    category: "Skincare Basics",
    intro:
      "Daily sun protection is one of the simplest habits that supports long-term skin appearance. Look for a formula you will actually wear — comfortable finish, suitable for your tone and climate — and apply it as the final step of your morning routine.",
  },
  {
    slug: "cleanser",
    title: "How to Choose the Right Cleanser",
    focus: "Choosing according to skin needs",
    category: "Product Education",
    intro:
      "A cleanser should leave skin feeling clean without stripping comfort. Match texture and rinse feel to your skin type and climate, then follow with moisturiser. If skin feels tight after washing, consider a gentler option.",
  },
  {
    slug: "mistakes",
    title: "Skincare Mistakes to Avoid",
    focus: "Common routine mistakes",
    category: "Skincare Myths",
    intro:
      "More products are not always better. Introducing several strong actives at once, skipping sunscreen, or ignoring how skin feels can make routines harder to stick with. Build slowly, read directions, and give products time before judging them.",
  },
  {
    slug: "layering",
    title: "How to Layer Skincare Products",
    focus: "Understanding product application order",
    category: "Daily Skincare Routines",
    intro:
      "A practical order is usually cleanser, water-based treatments or serums, moisturiser, then sunscreen in the morning. Follow each product's directions, and when combining actives, introduce one change at a time.",
  },
  {
    slug: "sensitive",
    title: "Understanding Sensitive Skin",
    focus: "Basic care considerations",
    category: "Face Care",
    intro:
      "Sensitive skin often prefers fewer fragrances, simpler routines and gradual introduction of new products. Patch-test when unsure, and if you have a known allergy or persistent concern, speak with a qualified dermatologist.",
  },
  {
    slug: "consistency",
    title: "Consistency in Skincare",
    focus: "Why maintaining a routine matters",
    category: "Skincare Basics",
    intro:
      "Skincare results are rarely overnight. A short routine you can repeat is usually more useful than an elaborate one you abandon. Choose products you understand, use them as directed, and review how your skin responds over weeks — not days.",
  },
] as const;

export default async function GuidePage() {
  const cms = await getPublishedPage("guide");
  if (cms && cms.body) {
    return (
      <article className="page max-w-3xl py-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">EDUCATION</span>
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
            <p className="font-mono text-mono-sm text-secondary">EDUCATION</p>
            <h1 className="mt-3 font-headline text-headline-lg-mobile leading-tight text-balance text-on-surface lg:text-headline-lg">
              The Seravia Skincare Journal
            </h1>
            <p className="mt-5 max-w-2xl font-body text-body-md text-pretty text-on-surface-variant sm:text-body-lg">
              A space for skincare knowledge, everyday routines and thoughtful insights to help you
              make more informed choices about caring for your skin.
            </p>
            <p className="mt-3 max-w-2xl font-label text-label-sm text-on-surface-variant">
              Educational content only — not medical advice. For diagnosis or treatment, consult a
              qualified dermatologist.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="page max-w-4xl py-section-md">
        <Reveal>
          <h2 className="font-headline text-[1.35rem] text-on-surface sm:text-[1.55rem]">
            Explore by theme
          </h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {categories.map((category) => (
              <span
                key={category}
                className="rounded-full border border-outline-variant bg-surface-lowest px-3 py-1.5 font-label text-label-sm text-on-surface-variant"
              >
                {category}
              </span>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={60}>
          <div className="seravia-stagger mt-10 grid gap-6 sm:grid-cols-2">
            {articles.map((article) => (
              <article
                key={article.slug}
                id={article.slug}
                className="flex flex-col gap-2 border-t border-outline-variant pt-5"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                  {article.category}
                </p>
                <h3 className="font-title text-title-lg text-on-surface">{article.title}</h3>
                <p className="font-label text-label-sm text-on-surface-variant">{article.focus}</p>
                <p className="mt-1 font-body text-sm text-pretty text-on-surface-variant sm:text-body-md">
                  {article.intro}
                </p>
              </article>
            ))}
          </div>
        </Reveal>

        <Reveal delayMs={100}>
          <div className="mt-12 flex flex-wrap gap-3">
            <Link href="/shop" className="btn">
              Explore the collection
            </Link>
            <Link href="/routine" className="btn-line">
              Build your routine
            </Link>
          </div>
        </Reveal>
      </section>
    </article>
  );
}
