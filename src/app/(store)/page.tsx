import Link from "next/link";
import { store } from "@/lib/store";
import { CATEGORIES, CONCERNS } from "@/lib/catalog";
import { inr } from "@/lib/pricing";
import { toCard } from "@/lib/dto";
import { ProductCard } from "@/components/product/card";
import { Bottle } from "@/components/product/bottle";
import { Stars } from "@/components/product/stars";
import { LayeringGuide } from "@/components/routine/layering-guide";

export const dynamic = "force-dynamic";

const principles = [
  {
    num: "01",
    title: "Full Transparency",
    copy: "Every active is named on the front label with its exact concentration. No proprietary blends hiding the dose.",
  },
  {
    num: "02",
    title: "Clinical Focus",
    copy: "Formulas are built around a real skin concern, not a passing trend. Short routines at evidence-backed strengths.",
  },
  {
    num: "03",
    title: "Indian Climate",
    copy: "Humidity, hard water, UV index, pollution, and melanin-rich skin are the brief — never an afterthought.",
  },
  {
    num: "04",
    title: "Honest Pricing",
    copy: "A complete morning and night dermatology-grade routine should never require a luxury markup.",
  },
];

const assurances = [
  { title: "Dermatologist Formulated", sub: "Doctor-owned clinical standards" },
  { title: "100% Fragrance-Free", sub: "Zero essential oils or dyes" },
  { title: "Free Delivery ₹499+", sub: "Dispatched within 24 hours" },
  { title: "UPI, Cards & COD", sub: "Easy 7-day unopened returns" },
];

export default async function HomePage() {
  const products = store.products
    .filter((product) => product.active)
    .sort((a, b) => a.featured - b.featured);
  const bestsellers = products.filter((product) => product.badge === "Bestseller").slice(0, 4);
  const hero = products.filter((product) =>
    ["vitamin-c-15", "spf-50-fluid", "niacinamide-10-zinc"].includes(product.slug)
  );
  const productById = new Map(store.products.map((product) => [product.id, product]));
  const reviews = store.reviews
    .filter((review) => review.published && review.rating >= 4 && productById.has(review.productId))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 3)
    .map((review) => ({ ...review, product: productById.get(review.productId)! }));

  return (
    <>
      {/* Hero */}
      <section className="border-b border-line bg-paper">
        <div className="page grid items-center gap-10 py-10 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-line bg-ivory px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.16em] text-sage">
              <span className="h-2 w-2 rounded-full bg-clay" />
              Seravia Lifesciences · Dermatologist Founded
            </span>
            <h1 className="mt-5 max-w-xl font-serif text-5xl leading-[0.98] tracking-tight text-ink sm:text-7xl">
              Doctor&apos;s science.
              <span className="mt-1.5 block italic text-sage">Indian skin.</span>
            </h1>
            <p className="mt-6 max-w-lg text-base leading-relaxed text-ink/80">
              Clinically focused skincare formulated for pigmentation, acne, sun protection, and barrier repair — engineered for Indian weather and melanin-rich skin.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/shop" className="btn px-6 py-3.5">
                Shop all formulas →
              </Link>
              <Link href="/routine" className="btn-line px-6 py-3.5">
                Take the 60s skin quiz
              </Link>
            </div>

            <div className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-line pt-6">
              <div>
                <p className="font-serif text-3xl text-ink">{products.length}</p>
                <p className="mt-0.5 text-xs text-stone">Targeted formulas</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-ink">100%</p>
                <p className="mt-0.5 text-xs text-stone">Actives disclosed</p>
              </div>
              <div>
                <p className="font-serif text-3xl text-ink">₹499+</p>
                <p className="mt-0.5 text-xs text-stone">Free express shipping</p>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl border border-line bg-sand px-6 pb-8 pt-12 sm:px-8">
            <div className="flex items-center justify-between text-[11px] font-medium uppercase tracking-[0.16em] text-stone">
              <span>Morning clinical trio</span>
              <span>AM Routine</span>
            </div>
            <div className="mt-8 flex items-end justify-center gap-3 sm:gap-6">
              {hero.map((product, index) => (
                <Link
                  key={product.slug}
                  href={`/shop/${product.slug}`}
                  className={`group flex flex-col items-center transition hover:-translate-y-1 ${
                    index === 1 ? "-mt-6" : "mt-4"
                  }`}
                >
                  <Bottle
                    accent={product.accent}
                    mark={product.mark}
                    size={index === 1 ? 256 : 204}
                    title={product.name}
                    category={product.category}
                  />
                  <div className="mt-3 rounded-lg border border-line bg-paper px-3 py-1.5 text-center shadow-sm transition group-hover:border-clay">
                    <p className="text-[11px] font-semibold text-ink">{product.mark}</p>
                    <p className="text-[11px] text-clay">{inr(product.price)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Clinical Assurances */}
      <section className="border-b border-line bg-ivory">
        <div className="page grid gap-4 py-6 sm:grid-cols-2 lg:grid-cols-4">
          {assurances.map((item) => (
            <div key={item.title} className="flex items-center gap-3 rounded-lg bg-paper px-4 py-3 border border-line">
              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-sand text-xs font-semibold text-sage">
                ✓
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ink">{item.title}</p>
                <p className="text-xs text-stone">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bestsellers */}
      <section className="page py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Customer favorites</p>
            <h2 className="mt-2 font-serif text-4xl tracking-tight text-ink">
              The formulas people finish
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => (
              <Link
                key={category.slug}
                href={`/shop?category=${category.slug}`}
                className="rounded-full border border-line bg-ivory px-3.5 py-1.5 text-xs font-medium text-ink transition hover:border-ink hover:bg-sand"
              >
                {category.name}
              </Link>
            ))}
            <Link
              href="/bundles"
              className="rounded-full border border-clay/40 bg-sand px-3.5 py-1.5 text-xs font-semibold text-clay transition hover:bg-clay hover:text-ivory"
            >
              Routine kits
            </Link>
            <Link href="/shop" className="ml-2 text-sm font-medium text-clay underline underline-offset-4">
              View all →
            </Link>
          </div>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {bestsellers.map((product) => (
            <ProductCard key={product.id} product={toCard(product)} />
          ))}
        </div>
      </section>

      {/* Shop by concern */}
      <section className="border-y border-line bg-ivory py-16">
        <div className="page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Targeted care</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight text-ink">
                Shop by skin concern
              </h2>
            </div>
            <Link href="/shop" className="text-sm font-medium text-clay underline underline-offset-4">
              Browse all {products.length} formulas →
            </Link>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {CONCERNS.map((concern) => {
              const count = products.filter((product) => product.concerns.includes(concern.slug)).length;
              return (
                <Link
                  key={concern.slug}
                  href={`/concern/${concern.slug}`}
                  className="group flex flex-col justify-between rounded-xl border border-line bg-paper p-6 transition hover:-translate-y-0.5 hover:border-clay hover:shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-sand px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.14em] text-sage">
                        {count} formulas
                      </span>
                      <span className="text-sm text-stone transition group-hover:translate-x-1 group-hover:text-clay">
                        →
                      </span>
                    </div>
                    <h3 className="mt-4 font-serif text-2xl tracking-tight text-ink group-hover:text-clay">
                      {concern.name}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-stone">{concern.line}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Clinical Belief Split Section */}
      <section className="page py-16">
        <div className="grid overflow-hidden rounded-2xl border border-line lg:grid-cols-2">
          <div className="flex flex-col justify-between bg-sage px-7 py-14 text-ivory lg:px-12">
            <div>
              <p className="eyebrow text-ivory/65">The Seravia standard</p>
              <h2 className="mt-3 font-serif text-4xl leading-tight tracking-tight sm:text-5xl">
                Skincare guided by science, not marketing hype.
              </h2>
              <p className="mt-6 max-w-lg text-sm leading-relaxed text-ivory/80">
                Seravia Lifesciences was founded by a dermatologist to bring medical judgement, carefully chosen ingredients, and clinically focused formulas to the concerns Indian skin actually meets: pigmentation, acne, sensitivity, tanning, and premature ageing.
              </p>
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/about" className="btn bg-ivory text-ink hover:bg-sand">
                Read our science
              </Link>
              <Link href="/ingredients" className="btn-line border-ivory/30 bg-transparent text-ivory hover:border-ivory hover:bg-ivory/10">
                Ingredient index
              </Link>
            </div>
          </div>

          <div className="grid bg-paper sm:grid-cols-2">
            {principles.map((item) => (
              <article key={item.title} className="border-t border-line p-7 sm:border-l">
                <span className="text-xs font-semibold tracking-[0.18em] text-clay">{item.num}</span>
                <h3 className="mt-3 font-serif text-2xl text-ink">{item.title}</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ink/75">{item.copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section className="page pb-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Real wear notes</p>
            <h2 className="mt-2 font-serif text-4xl text-ink">Notes from people using the range</h2>
          </div>
          <Link href="/shop" className="text-sm font-medium text-clay underline underline-offset-4">
            Read product reviews →
          </Link>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {reviews.map((review) => (
            <blockquote key={review.id} className="flex flex-col justify-between rounded-xl border border-line bg-ivory p-6">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <Stars value={review.rating} />
                  {review.verified ? (
                    <span className="rounded-full bg-paper px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-sage border border-line">
                      ✓ Verified buyer
                    </span>
                  ) : null}
                </div>
                <p className="mt-4 font-serif text-xl leading-snug text-ink">{review.title}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-ink/80">{review.body}</p>
              </div>
              <footer className="mt-5 border-t border-line pt-3 text-xs uppercase tracking-[0.14em] text-stone">
                {review.author} · {review.skinType} ·{" "}
                <Link href={`/shop/${review.product.slug}`} className="text-ink underline underline-offset-2">
                  {review.product.name}
                </Link>
              </footer>
            </blockquote>
          ))}
        </div>
      </section>

      {/* Interactive AM / PM Layering Guide */}
      <section className="page pb-12">
        <LayeringGuide />
      </section>

      {/* Routine CTA Banner */}
      <section className="page pb-4">
        <div className="grid items-center gap-8 rounded-2xl border border-line bg-sand px-7 py-10 md:grid-cols-[1.4fr_0.8fr] md:px-12">
          <div>
            <p className="eyebrow text-sage">Four steps, not fourteen</p>
            <h2 className="mt-2 font-serif text-4xl tracking-tight text-ink">
              A routine for your concern and your weather.
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink/75">
              Answer four quick questions. Leave with a cleanser, one targeted serum, a barrier moisturiser, and SPF 50 — chosen for Indian climate, not a generic quiz.
            </p>
            <Link href="/routine" className="btn mt-6">
              Build my routine →
            </Link>
          </div>
          <div className="text-left md:text-right">
            <p className="font-serif text-6xl italic leading-none text-sage">AM / PM</p>
            <p className="mt-2 text-xs uppercase tracking-[0.16em] text-stone">60-second dermatologist logic</p>
          </div>
        </div>
      </section>
    </>
  );
}
