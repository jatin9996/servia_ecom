"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import dynamic from "next/dynamic";
import { OfferFloatingBadge } from "@/components/promo/offer-floating-badge";
import { SpecialOfferPopup } from "@/components/promo/special-offer-popup";
import {
  hasSeenPopup,
  markPopupSeen,
  offerCampaignId,
  pickPopupOffer,
} from "@/lib/offer-popup";
import type { Offer } from "@/lib/types";

const OfferCelebration = dynamic(
  () => import("@/components/promo/offer-celebration").then((mod) => mod.OfferCelebration),
  { ssr: false },
);

const POLL_MS = 30_000;
const EXIT_MS = 280;

export function SpecialOfferHost() {
  const pathname = usePathname();
  const [offer, setOffer] = useState<Offer | null>(null);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [badge, setBadge] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const delayRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);
  const scheduledId = useRef<string | null>(null);
  const celebratingRef = useRef(false);
  const offerRef = useRef<Offer | null>(null);
  const openRef = useRef(false);

  offerRef.current = offer;
  openRef.current = open;

  const clearDelay = useCallback(() => {
    if (delayRef.current) window.clearTimeout(delayRef.current);
    delayRef.current = null;
  }, []);

  const showPopup = useCallback((next: Offer) => {
    setOffer(next);
    setOpen(true);
    setLeaving(false);
    setBadge(false);
    markPopupSeen(next, "shown");
  }, []);

  const considerOffers = useCallback(
    (offers: Offer[]) => {
      const next = pickPopupOffer(offers);
      const current = offerRef.current;

      if (!next) {
        clearDelay();
        scheduledId.current = null;
        setOpen(false);
        setLeaving(false);
        setBadge(false);
        setOffer(null);
        return;
      }

      if (current && offerCampaignId(current) !== offerCampaignId(next) && openRef.current) {
        markPopupSeen(current, "closed");
      }

      setOffer(next);

      if (openRef.current && current && offerCampaignId(current) === offerCampaignId(next)) {
        return;
      }

      if (hasSeenPopup(next)) {
        clearDelay();
        scheduledId.current = offerCampaignId(next);
        setOpen(false);
        setLeaving(false);
        setBadge(true);
        return;
      }

      if (scheduledId.current === offerCampaignId(next) && delayRef.current) return;

      scheduledId.current = offerCampaignId(next);
      clearDelay();
      const delay = Math.max(0, next.popupDelayMs ?? 3000);
      delayRef.current = window.setTimeout(() => {
        delayRef.current = null;
        if (!hasSeenPopup(next)) showPopup(next);
      }, delay);
    },
    [clearDelay, showPopup],
  );

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const response = await fetch("/api/offers/active", { cache: "no-store" });
        if (!response.ok) return;
        const data = (await response.json()) as { offers?: Offer[] };
        if (!cancelled) considerOffers(data.offers ?? []);
      } catch {
        // Keep the last known campaign if the API is briefly unavailable.
      }
    };
    void load();
    const timer = window.setInterval(() => {
      if (!document.hidden) void load();
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      clearDelay();
      if (exitRef.current) window.clearTimeout(exitRef.current);
    };
  }, [clearDelay, considerOffers]);

  const hidePopup = useCallback(() => {
    const current = offerRef.current;
    if (!current) return;
    setLeaving(true);
    markPopupSeen(current, "closed");
    if (exitRef.current) window.clearTimeout(exitRef.current);
    exitRef.current = window.setTimeout(() => {
      setOpen(false);
      setLeaving(false);
      setBadge(true);
    }, EXIT_MS);
  }, []);

  const stopCelebration = useCallback(() => {
    celebratingRef.current = false;
    setCelebrating(false);
  }, []);

  const onCopied = useCallback(() => {
    if (celebratingRef.current) return;
    if (offerRef.current?.celebrationEnabled === false) return;
    celebratingRef.current = true;
    setCelebrating(true);
  }, []);

  if (pathname.startsWith("/admin") || pathname.startsWith("/checkout")) return null;

  return (
    <>
      {offer ? (
        <SpecialOfferPopup
          offer={offer}
          visible={open}
          leaving={leaving}
          onClose={hidePopup}
          onCopied={onCopied}
          onCopyFailed={() => undefined}
        />
      ) : null}
      <OfferFloatingBadge
        visible={Boolean(offer) && badge && !open}
        onOpen={() => {
          if (offerRef.current) showPopup(offerRef.current);
        }}
      />
      <OfferCelebration active={celebrating} onDone={stopCelebration} />
    </>
  );
}
