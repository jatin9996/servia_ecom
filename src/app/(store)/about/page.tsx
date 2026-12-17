import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Our science" };

const pillars = [
  "Melanin-rich skin that tans, marks, and scars differently from the skin most global formulas were tested on.",
  "Humidity that congests, air-conditioning that dehydrates, and hard water that leaves a tight feel after washing.",
  "Pollution and long commutes, which make daily sunscreen more useful than another heavy night oil.",
  "A preference for short, consistent routines people will still be using in June.",
];

export default function AboutPage() {
  return (
    <article className="page max-w-4xl py-14">
      <div className="rounded-2xl border border-line bg-ivory p-7 sm:p-10">
        <p className="eyebrow">Seravia Lifesciences</p>
        <h1 className="mt-3 font-serif text-4xl leading-[1.04] tracking-tight text-ink sm:text-5xl">
          Doctor-owned. Doctor-formulated. Made for Indian skin.
        </h1>
        <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-ink/85">
          <p>
            Seravia Lifesciences was created with a simple belief: skincare should be guided by science, not just marketing.
          </p>
          <p>
            Founded by a dermatologist, Seravia brings medical expertise, carefully selected ingredients, and clinically focused formulations together to address the real concerns of Indian skin and climate.
          </p>
          <p>
            Where pigmentation, acne, sensitivity, tanning, and premature ageing are everyday realities, consumers deserve formulas developed with a doctor&apos;s understanding of skin health.
          </p>
        </div>
      </div>

      <h2 className="mt-12 font-serif text-3xl text-ink">
        What &ldquo;for Indian skin&rdquo; means here
      </h2>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        {pillars.map((text, index) => (
          <div key={index} className="rounded-xl border border-line bg-paper p-5">
            <span className="text-xs font-semibold tracking-[0.16em] text-clay">
              0{index + 1}
            </span>
            <p className="mt-2 text-sm leading-relaxed text-ink/85">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-10 rounded-2xl border border-line bg-sage p-7 text-ivory sm:p-9">
        <p className="eyebrow text-ivory/65">Formulation standard</p>
        <h2 className="mt-2 font-serif text-3xl">How a formula earns its place</h2>
        <p className="mt-4 text-sm leading-relaxed text-ivory/85">
          Each product leads with a named active and a stated concentration. Textures are chosen for heat and humidity. Fragrance, essential oils, and drying alcohols are left out. We do not publish miracle percentages — if a concern needs a prescription, an in-clinic dermatologist is the right next step.
        </p>
        <p className="mt-6 font-serif text-2xl italic text-ivory">
          Seravia — Doctor’s Science. Indian Skin. Trusted Care.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/shop" className="btn bg-ivory text-ink hover:bg-sand">
            Shop the range →
          </Link>
          <Link href="/routine" className="btn-line border-ivory/30 bg-transparent text-ivory hover:border-ivory hover:bg-ivory/10">
            Build your routine
          </Link>
        </div>
      </div>
    </article>
  );
}
