/** Shared brand voice + confirmed public business details. */
export const BRAND = {
  name: "Seravia Lifesciences",
  shortName: "Seravia",
  tagline: "Skincare, Thoughtfully Yours.",
  supportEmail: "care@seravia.life",
  hours: "Weekdays, 10:00–18:00 IST",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://seravialifesciences.com",
  copyrightYear: 2026,
} as const;

export const CATEGORY_FORM: Record<string, string> = {
  cleanser: "Cleanser",
  serum: "Serum",
  moisturiser: "Cream / Moisturiser",
  sunscreen: "Fluid / Lotion",
  treatment: "Treatment",
};
