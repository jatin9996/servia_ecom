"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { SpecialOfferHeroPopup } from "@/components/promo/special-offer-hero-popup";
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

const EXIT_MS = 280;

export function SpecialOfferHeroHost({
  offers,
  onOpenChange,
}: {
  offers: Offer[];
  onOpenChange?: (open: boolean) => void;
}) {
  const [offer, setOffer] = useState<Offer | null>(null);
  const [open, setOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const delayRef = useRef<number | null>(null);
  const exitRef = useRef<number | null>(null);
  const scheduledId = useRef<string | null>(null);
  const celebratingRef = useRef(false);
  const offerRef = useRef<Offer | null>(null);
  const openRef = useRef(false);

  offerRef.current = offer;
  openRef.current = open;

  const setPopupOpen = useCallback(
    (next: boolean) => {
      setOpen(next);
      onOpenChange?.(next);
    },
    [onOpenChange],
  );

  const clearDelay = useCallback(() => {
    if (delayRef.current) window.clearTimeout(delayRef.current);
    delayRef.current = null;
  }, []);

  const showPopup = useCallback(
    (next: Offer) => {
      setOffer(next);
      openRef.current = true;
      setPopupOpen(true);
      setLeaving(false);
      markPopupSeen(next, "shown");
    },
    [setPopupOpen],
  );

  const considerOffers = useCallback(
    (nextOffers: Offer[]) => {
      const next = pickPopupOffer(nextOffers);
      const current = offerRef.current;

      if (!next) {
        clearDelay();
        scheduledId.current = null;
        openRef.current = false;
        setPopupOpen(false);
        setLeaving(false);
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
        if (openRef.current) return;
        clearDelay();
        scheduledId.current = offerCampaignId(next);
        setPopupOpen(false);
        setLeaving(false);
        return;
      }

      if (scheduledId.current === offerCampaignId(next) && delayRef.current) return;

      scheduledId.current = offerCampaignId(next);
      clearDelay();
      const delay = Math.max(0, next.popupDelayMs ?? 2500);
      delayRef.current = window.setTimeout(() => {
        delayRef.current = null;
        if (!hasSeenPopup(next)) showPopup(next);
      }, delay);
    },
    [clearDelay, setPopupOpen, showPopup],
  );

  useEffect(() => {
    considerOffers(offers);
    return () => {
      clearDelay();
    };
  }, [clearDelay, considerOffers, offers]);

  useEffect(() => {
    return () => {
      if (exitRef.current) window.clearTimeout(exitRef.current);
    };
  }, []);

  const hidePopup = useCallback(() => {
    const current = offerRef.current;
    if (!current) return;
    setLeaving(true);
    openRef.current = false;
    markPopupSeen(current, "closed");
    if (exitRef.current) window.clearTimeout(exitRef.current);
    exitRef.current = window.setTimeout(() => {
      setPopupOpen(false);
      setLeaving(false);
    }, EXIT_MS);
  }, [setPopupOpen]);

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

  return (
    <>
      {offer ? (
        <SpecialOfferHeroPopup
          offer={offer}
          visible={open}
          leaving={leaving}
          onClose={hidePopup}
          onCopied={onCopied}
          onCopyFailed={() => undefined}
        />
      ) : null}
      <OfferCelebration active={celebrating} onDone={stopCelebration} />
    </>
  );
}
