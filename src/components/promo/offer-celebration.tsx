"use client";

import { useEffect } from "react";
import { ConfettiCelebration } from "@/components/promo/confetti-celebration";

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
    const timer = window.setTimeout(onDone, reduced ? 900 : DURATION_MS);
    return () => window.clearTimeout(timer);
  }, [active, onDone]);

  if (!active) return null;

  return (
    <div className="offer-celebration" aria-hidden="true">
      <ConfettiCelebration active={active} />
    </div>
  );
}
