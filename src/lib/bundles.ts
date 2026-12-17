export type BundleDefinition = {
  slug: string;
  name: string;
  tagline: string;
  whenToUse: string;
  discountPercent: number;
  productSlugs: string[];
};

export const BUNDLES: BundleDefinition[] = [
  {
    slug: "morning-brightening-duo",
    name: "Morning Protection & Brightening Duo",
    tagline:
      "Ethyl Ascorbic Vitamin C 15% paired with zero-white-cast SPF 50 PA++++ fluid for tan, dullness, and daily UV.",
    whenToUse: "AM",
    discountPercent: 10,
    productSlugs: ["vitamin-c-15", "spf-50-fluid"],
  },
  {
    slug: "acne-pore-control-trio",
    name: "Acne & Pore Control Trio",
    tagline:
      "Amino cleansing, 2% salicylic acid at night, and 10% niacinamide for oil, blackheads, and post-acne marks.",
    whenToUse: "AM + PM",
    discountPercent: 12,
    productSlugs: ["amino-cleanser", "niacinamide-10-zinc", "salicylic-acid-2"],
  },
  {
    slug: "barrier-recovery-kit",
    name: "Barrier Recovery & Hydration Kit",
    tagline:
      "Calm tight, hard-water-stressed skin with a mild cleanser, 2% hyaluronic serum, and 3:1 ceramide cream.",
    whenToUse: "AM + PM",
    discountPercent: 12,
    productSlugs: ["amino-cleanser", "hyaluronic-2", "ceramide-barrier-cream"],
  },
];
