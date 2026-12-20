"use client";

import { useEffect, useMemo, useState } from "react";
import { HeroBanner } from "@/components/home/hero-banner";
import { slidesFromOffers } from "@/components/home/hero-slides";
import { SpecialOfferHeroHost } from "@/components/promo/special-offer-hero-host";
import type { Offer } from "@/lib/types";

const POLL_MS = 30_000;

export function HeroPromotions({ initialOffers }: { initialOffers: Offer[] }) {
  const [offers, setOffers] = useState(initialOffers);
  const [offerOpen, setOfferOpen] = useState(false);
  const slides = useMemo(() => slidesFromOffers(offers), [offers]);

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
        // Keep the last known promotions if the API is briefly unavailable.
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

  return (
    <div className="relative">
      <HeroBanner slides={slides} pausedExternally={offerOpen} />
      <SpecialOfferHeroHost offers={offers} onOpenChange={setOfferOpen} />
    </div>
  );
}
