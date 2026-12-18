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
    <article className="page max-w-4xl py-gutter-xl">
      <div className="rounded-xl border border-outline-variant bg-surface-low p-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">SERAVIA LIFESCIENCES</span>
        <h1 className="mt-3 font-headline text-headline-lg-mobile leading-tight text-on-surface lg:text-headline-lg">
          Doctor-owned. Doctor-formulated. Made for Indian skin.
        </h1>
        <div className="mt-6 space-y-4 font-body text-body-lg text-on-surface/85">
          <p>
            Seravia Lifesciences was created with a simple belief: skincare should be guided by
            science, not just marketing.
          </p>
          <p>
            Founded by a dermatologist, Seravia brings medical expertise, carefully selected
            ingredients, and clinically focused formulations together to address the real concerns
            of Indian skin and climate.
          </p>
          <p>
            Where pigmentation, acne, sensitivity, tanning, and premature ageing are everyday
            realities, consumers deserve formulas developed with a doctor&apos;s understanding of
            skin health.
          </p>
        </div>
      </div>

      <h2 className="mt-section-md font-headline text-headline-md text-on-surface">
        What &ldquo;for Indian skin&rdquo; means here
      </h2>
      <div className="mt-5 grid gap-gutter-md sm:grid-cols-2">
        {pillars.map((text, index) => (
          <div
            key={index}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
          >
            <span className="font-mono text-mono-sm text-secondary">
              0{index + 1}
            </span>
            <p className="mt-2 font-body text-body-md text-on-surface/85">{text}</p>
          </div>
        ))}
      </div>

      <div className="mt-gutter-xl rounded-xl border border-primary bg-primary p-gutter-xl text-primary-on">
        <span className="font-mono text-mono-sm text-primary-on-container">FORMULATION STANDARD</span>
        <h2 className="mt-2 font-headline text-headline-md">How a formula earns its place</h2>
        <p className="mt-4 font-body text-body-md text-primary-on/85">
          Each product leads with a named active and a stated concentration. Textures are chosen for
          heat and humidity. Fragrance, essential oils, and drying alcohols are left out. We do not
          publish miracle percentages — if a concern needs a prescription, an in-clinic dermatologist
          is the right next step.
        </p>
        <p className="mt-6 font-headline text-title-lg italic text-primary-on">
          Seravia — Doctor’s Science. Indian Skin. Trusted Care.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/shop" className="btn bg-surface-lowest text-primary hover:bg-surface-low">
            Shop the range →
          </Link>
          <Link
            href="/routine"
            className="btn-line border-primary-on/30 bg-transparent text-primary-on hover:border-primary-on hover:bg-primary-on/10"
          >
            Build your routine
          </Link>
        </div>
      </div>
    </article>
  );
}
