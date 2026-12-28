import { cloudinaryDeliveryUrl } from "@/lib/cloudinary-url";
import { mediaUrl } from "@/lib/media";
import type { HeroBanner, Offer } from "@/lib/types";

export type HeroSlide = {
  id: string;
  eyebrow?: string;
  title?: string;
  copy?: string;
  couponCode?: string | null;
  cta?: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  image: string;
  mobileImage?: string;
  imageAlt: string;
  desktopPosition: string;
  mobilePosition: string;
  tone: "light" | "portrait";
};

/** No Stitch mockup default slides are shown on the live storefront. */
export const HERO_SLIDES: HeroSlide[] = [];

export function resolveOfferSlideImage(
  raw?: string | null,
  variant: "banner" | "mobileBanner" = "banner",
): string | null {
  const value = raw?.trim() ?? "";
  if (!value) return null;
  if (value.startsWith("https://") || value.startsWith("http://")) {
    return cloudinaryDeliveryUrl(value, variant);
  }
  if (value.startsWith("/") && !value.startsWith("//")) {
    return mediaUrl(value);
  }
  return null;
}

export function isOfferCurrentlyActive(offer: Offer, now = Date.now()): boolean {
  if (offer.status && offer.status !== "PUBLISHED") return false;
  if (offer.startsAt) {
    const start = new Date(offer.startsAt).getTime();
    if (!Number.isNaN(start) && start > now) return false;
  }
  if (offer.endsAt) {
    const end = new Date(offer.endsAt).getTime();
    if (!Number.isNaN(end) && end < now) return false;
  }
  return true;
}

export function slidesFromBanners(banners: HeroBanner[]): HeroSlide[] {
  return banners
    .filter((b) => Boolean(b.desktopImageUrl))
    .sort((a, b) => a.sort - b.sort)
    .map((banner) => {
      const desktop = resolveOfferSlideImage(banner.desktopImageUrl, "banner");
      if (!desktop) return null;
      const mobile =
        resolveOfferSlideImage(banner.mobileImageUrl, "mobileBanner") ?? desktop;
      const cta =
        banner.ctaLabel && banner.ctaHref
          ? { label: banner.ctaLabel, href: banner.ctaHref }
          : undefined;
      return {
        id: `banner-${banner.id}`,
        title: banner.heading?.trim() || undefined,
        copy: banner.description?.trim() || undefined,
        cta,
        image: desktop,
        mobileImage: mobile,
        imageAlt: banner.altText?.trim() || banner.heading?.trim() || banner.name,
        desktopPosition: "center center",
        mobilePosition: "center center",
        tone: "light",
      } as HeroSlide;
    })
    .filter((slide): slide is HeroSlide => slide !== null);
}

export function slidesFromOffers(offers: Offer[], now = Date.now()): HeroSlide[] {
  const activeOffers = offers.filter((offer) => isOfferCurrentlyActive(offer, now));
  const out: HeroSlide[] = [];
  for (const offer of activeOffers) {
    const resolvedImage = resolveOfferSlideImage(offer.imageUrl, "banner");
    if (!resolvedImage) continue;
    const mobileImage = resolveOfferSlideImage(offer.imageUrl, "mobileBanner") ?? resolvedImage;
    out.push({
      id: `offer-${offer.id}`,
      eyebrow: offer.subtitle?.trim() || "Current offer",
      title: offer.title,
      copy: offer.description,
      couponCode: offer.couponCode,
      cta: { href: "/shop", label: "Shop the offer" },
      secondaryCta: { href: "/shop", label: "View the collection" },
      image: resolvedImage,
      mobileImage,
      imageAlt: offer.title || "Seravia promotional offer",
      desktopPosition: "center center",
      mobilePosition: "center center",
      tone: "light",
    });
  }
  return out;
}
