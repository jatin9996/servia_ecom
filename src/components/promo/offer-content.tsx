"use client";

import { formatOfferValue } from "@/lib/offer-popup";
import type { Offer } from "@/lib/types";

export function OfferContent({ offer }: { offer: Offer }) {
  return (
    <div className="offer-popup-content">
      {offer.imageUrl ? (
        // Admin-supplied campaign art can be any URL, so a native image avoids a Next domain allowlist.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={offer.imageUrl} alt="" className="offer-popup-image" />
      ) : (
        <div className="offer-popup-mark" aria-hidden="true">
          <span />
        </div>
      )}
      <p className="offer-popup-kicker">Special celebration offer</p>
      <h2 className="offer-popup-title">{offer.title}</h2>
      <p className="offer-popup-copy">{offer.description}</p>
      <p className="offer-popup-value">{formatOfferValue(offer)} on your purchase.</p>
      {offer.couponCode ? (
        <p className="offer-popup-code-label">
          Use coupon code
          <span>{offer.couponCode}</span>
        </p>
      ) : null}
      <p className="offer-popup-limit">Limited period offer</p>
    </div>
  );
}
