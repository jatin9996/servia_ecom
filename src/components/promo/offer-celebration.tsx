"use client";

import { useEffect } from "react";
import { ConfettiCelebration } from "@/components/promo/confetti-celebration";
import { PartyPopperAnimation } from "@/components/promo/party-popper-animation";

const DURATION_MS = 3600;

export function OfferCelebration({
  active,
  onDone,
}: {
  active: boolean;
  onDone: () => void;
}) {
  useEffect(() => {
    if (!active) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(onDone, reduced ? 1400 : DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div className="offer-celebration" aria-live="polite">
      <PartyPopperAnimation active={active} />
      <ConfettiCelebration active={active} />
      <div className="offer-celebration-sparkles" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <p className="offer-celebration-message">YAY! YOUR COUPON IS READY!</p>
    </div>
  );
}
