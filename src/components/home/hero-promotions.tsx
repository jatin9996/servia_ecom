"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { HeroBanner } from "@/components/home/hero-banner";
import { slidesFromOffers } from "@/components/home/hero-slides";
import { CelebrationOverlay } from "@/components/promo/celebration-overlay";
import type { Offer } from "@/lib/types";

const POLL_MS = 45_000;

function celebrationStorageKey(offer: Offer) {
  return `seravia-celebrated:${offer.campaignId ?? offer.id}:${offer.celebrationKey ?? ""}`;
}

function pickCelebration(offers: Offer[]) {
  return (
    offers.find(
      (offer) =>
        offer.celebrate &&
        offer.celebrationEnabled &&
        offer.celebrationKey,
    ) ?? null
  );
}

export function HeroPromotions({ initialOffers }: { initialOffers: Offer[] }) {
  const [offers, setOffers] = useState(initialOffers);
  const [celebrating, setCelebrating] = useState<Offer | null>(null);
  const slides = useMemo(() => slidesFromOffers(offers), [offers]);

  useEffect(() => {
    setOffers(initialOffers);
  }, [initialOffers]);

  const maybeCelebrate = useCallback((nextOffers: Offer[]) => {
    const candidate = pickCelebration(nextOffers);
    if (!candidate) return;
    const key = celebrationStorageKey(candidate);
    if (!candidate.celebrationKey || window.localStorage.getItem(key)) return;
    window.localStorage.setItem(key, "1");
    setCelebrating(candidate);
  }, []);

  useEffect(() => {
    maybeCelebrate(offers);
  }, [maybeCelebrate, offers]);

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

  const stopCelebration = useCallback(() => setCelebrating(null), []);

  return (
    <div className="relative">
      <HeroBanner slides={slides} />
      <CelebrationOverlay
        type={celebrating?.celebrationType ?? "CONFETTI"}
        active={Boolean(celebrating)}
        onDone={stopCelebration}
      />
    </div>
  );
}
