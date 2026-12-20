"use client";

import type { ReactNode } from "react";
import { CouponCodeDisplay } from "@/components/promo/coupon-code-display";
import { formatOfferDiscount } from "@/lib/offer-popup";
import type { Offer } from "@/lib/types";

const FALLBACK_IMAGE = "/stitch/storefront/image_1.png";

export function OfferContent({
  offer,
  action,
}: {
  offer: Offer;
  action?: ReactNode;
}) {
  const discount = formatOfferDiscount(offer);
  const imageSrc = offer.imageUrl?.trim() || FALLBACK_IMAGE;

  return (
    <div className="offer-hero-content">
      <div className="offer-hero-copy">
        <p className="offer-hero-kicker">{offer.title}</p>
        {offer.subtitle ? <p className="offer-hero-subtitle">{offer.subtitle}</p> : null}
        <p className="offer-hero-discount">
          <span>{discount.amount}</span>
          {discount.suffix}
        </p>
        <p className="offer-hero-description">{offer.description}</p>
        {offer.couponCode ? <CouponCodeDisplay code={offer.couponCode} /> : null}
        {action}
        <p className="offer-hero-limit">Limited period offer</p>
      </div>
      <div className="offer-hero-media">
        {/* Campaign art may be any admin URL; native img avoids a Next domain allowlist. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={imageSrc} alt="" />
      </div>
    </div>
  );
}
