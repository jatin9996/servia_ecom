"use client";

import { useEffect, useMemo, useState } from "react";
import { HeroBanner } from "@/components/home/hero-banner";
import {
  slidesFromBanners,
  slidesFromOffers,
} from "@/components/home/hero-slides";
import { SpecialOfferHeroHost } from "@/components/promo/special-offer-hero-host";
import type { HeroBanner as HeroBannerRecord, Offer } from "@/lib/types";

const POLL_MS = 30_000;

export function HeroPromotions({
  initialOffers,
  initialBanners = [],
}: {
  initialOffers: Offer[];
  initialBanners?: HeroBannerRecord[];
}) {
  const [offers, setOffers] = useState(initialOffers);
  const [offerOpen, setOfferOpen] = useState(false);

  useEffect(() => {
    setOffers(initialOffers);
  }, [initialOffers]);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/offers/active", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { offers?: Offer[] };
        if (!cancelled && data.offers) setOffers(data.offers);
      } catch {
        // Keep last known offers if API is briefly unavailable.
      }
    };
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  // Precedence: 1) Active manual HeroBanners, 2) Active Offers with valid imageUrl, 3) Empty (omitted)
  const slides = useMemo(() => {
    const bannerSlides = slidesFromBanners(initialBanners);
    if (bannerSlides.length > 0) return bannerSlides;
    return slidesFromOffers(offers);
  }, [initialBanners, offers]);

  if (slides.length === 0 && offers.length === 0) return null;

  return (
    <div className="relative">
      {slides.length > 0 ? (
        <HeroBanner slides={slides} pausedExternally={offerOpen} />
      ) : null}
      <SpecialOfferHeroHost offers={offers} onOpenChange={setOfferOpen} />
    </div>
  );
}
