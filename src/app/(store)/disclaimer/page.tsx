import type { Metadata } from "next";
import Link from "next/link";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Disclaimer",
  description:
    "Important disclaimer about Seravia Lifesciences products, website content and skincare guidance.",
};

export default async function DisclaimerPage() {
  const cms = await getPublishedPage("disclaimer");
  if (cms && cms.body) {
    return (
      <article className="page max-w-3xl py-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">LEGAL</span>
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
    <article className="page max-w-3xl py-gutter-xl">
      <span className="font-mono text-mono-sm text-secondary">LEGAL</span>
      <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
        Disclaimer
      </h1>
      <div className="mt-8 space-y-4 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl font-body text-body-md leading-relaxed text-on-surface/85">
        <p>
          Seravia Lifesciences products are cosmetics intended for personal skincare use. They are
          not medicines and are not intended to diagnose, treat, cure or prevent any disease.
        </p>
        <p>
          Website content, including the Skincare Journal and product descriptions, is provided for
          general information. Individual results vary. Always follow the directions and warnings on
          product packaging. If you have sensitive skin, a known allergy, or a medical concern,
          consult a qualified dermatologist before use.
        </p>
        <p>
          For questions, contact{" "}
          <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
            {BRAND.supportEmail}
          </a>
          .
        </p>
      </div>
      <p className="mt-6 font-label text-label-sm text-on-surface-variant">
        <Link href="/privacy" className="text-primary underline underline-offset-4">
          Privacy
        </Link>
        {" · "}
        <Link href="/terms" className="text-primary underline underline-offset-4">
          Terms
        </Link>
        {" · "}
        <Link href="/contact" className="text-primary underline underline-offset-4">
          Contact
        </Link>
      </p>
    </article>
  );
}
