"use client";

import { useEffect } from "react";
import { CouponCopyButton } from "@/components/promo/coupon-copy-button";
import { OfferContent } from "@/components/promo/offer-content";
import type { Offer } from "@/lib/types";

export function SpecialOfferPopup({
  offer,
  visible,
  leaving,
  onClose,
  onCopied,
  onCopyFailed,
}: {
  offer: Offer;
  visible: boolean;
  leaving: boolean;
  onClose: () => void;
  onCopied: () => void;
  onCopyFailed: () => void;
}) {
  useEffect(() => {
    if (!visible) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [visible, onClose]);

  if (!visible && !leaving) return null;

  return (
    <aside
      className={`offer-popup ${leaving ? "is-leaving" : "is-visible"}`}
      role="dialog"
      aria-modal="false"
      aria-labelledby="seravia-offer-title"
    >
      <button type="button" className="offer-popup-close" onClick={onClose} aria-label="Close offer">
        ×
      </button>
      <div id="seravia-offer-title">
        <OfferContent offer={offer} />
      </div>
      {offer.couponCode ? (
        <CouponCopyButton code={offer.couponCode} onCopied={onCopied} onFailed={onCopyFailed} />
      ) : null}
    </aside>
  );
}
