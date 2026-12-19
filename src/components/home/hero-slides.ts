import type { Offer } from "@/lib/types";

export type HeroSlide = {
  id: string;
  eyebrow: string;
  title: string;
  copy: string;
  couponCode?: string | null;
  cta: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  image: string;
  imageAlt: string;
  desktopPosition: string;
  mobilePosition: string;
  tone: "light" | "portrait";
};

export const HERO_SLIDES: HeroSlide[] = [
  {
    id: "ritual",
    eyebrow: "The art of thoughtful skincare",
    title: "Skincare, Thoughtfully Yours.",
    copy: "Discover a more thoughtful approach to everyday skincare with Seravia Lifesciences.",
    cta: { href: "#catalog", label: "Shop all products" },
    secondaryCta: { href: "#categories", label: "Explore our collection" },
    image: "/stitch/storefront/image_1.png",
    imageAlt: "Seravia Lifesciences skincare essentials",
    desktopPosition: "96% center",
    mobilePosition: "center 78%",
    tone: "light",
  },
  {
    id: "serums",
    eyebrow: "Targeted care",
    title: "Serums chosen with intention.",
    copy: "Niacinamide, vitamin C, hyaluronic acid and more — named actives, clear guidance, everyday wear.",
    cta: { href: "/shop?category=serum", label: "Shop serums" },
    image: "/stitch/storefront/image_1.png",
    imageAlt: "Seravia serum bottles arranged on stone",
    desktopPosition: "98% 42%",
    mobilePosition: "62% 82%",
    tone: "light",
  },
  {
    id: "routine",
    eyebrow: "Everyday ritual",
    title: "A routine that fits real days.",
    copy: "Cleanse, treat, moisturise and protect — considered steps for humid climate wear.",
    cta: { href: "#regimen", label: "Build your routine" },
    secondaryCta: { href: "/shop", label: "View the collection" },
    image: "/stitch/storefront/image_1.png",
    imageAlt: "Seravia daily skincare ritual",
    desktopPosition: "97% 56%",
    mobilePosition: "center 84%",
    tone: "light",
  },
  {
    id: "expertise",
    eyebrow: "Guided by care",
    title: "Clarity before complexity.",
    copy: "Product choices shaped by clinical thinking, honest explanations and routines you can keep.",
    cta: { href: "/about", label: "Discover our story" },
    image: "/stitch/storefront/image_7.png",
    imageAlt: "Dermatology expertise guiding Seravia product selection",
    desktopPosition: "82% 18%",
    mobilePosition: "center 14%",
    tone: "portrait",
  },
  {
    id: "barrier",
    eyebrow: "Climate-aware skincare",
    title: "Comfort for Indian weather.",
    copy: "Formulas and routines considered for humidity, hard water and high UV — without unnecessary theatre.",
    cta: { href: "#doctors", label: "Meet the approach" },
    image: "/stitch/storefront/image_8.png",
    imageAlt: "Barrier-focused skincare guidance from Seravia",
    desktopPosition: "78% 16%",
    mobilePosition: "center 12%",
    tone: "portrait",
  },
];

export function slidesFromOffers(offers: Offer[]): HeroSlide[] {
  if (offers.length === 0) return HERO_SLIDES;
  const offerSlides = offers.map((offer, index) => {
    const visual = HERO_SLIDES[index % HERO_SLIDES.length];
    return {
      id: `offer-${offer.id}`,
      eyebrow: "Current offer",
      title: offer.title,
      copy: offer.description,
      couponCode: offer.couponCode,
      cta: { href: "/shop", label: "Shop the offer" },
      secondaryCta: { href: "/shop", label: "View the collection" },
      image: visual.image,
      imageAlt: visual.imageAlt,
      desktopPosition: visual.desktopPosition,
      mobilePosition: visual.mobilePosition,
      tone: visual.tone,
    } satisfies HeroSlide;
  });
  return [...offerSlides, ...HERO_SLIDES];
}
