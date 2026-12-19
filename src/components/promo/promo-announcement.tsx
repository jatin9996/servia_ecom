"use client";

import { useEffect, useState } from "react";
import { CouponHighlight } from "@/components/promo/coupon-highlight";
import type { Offer } from "@/lib/types";

export function PromoAnnouncement() {
  const [offer, setOffer] = useState<Offer | null>(null);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/offers/active", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { offers?: Offer[] } | null) => {
        if (!cancelled) setOffer(data?.offers?.[0] ?? null);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  if (offer?.couponCode) {
    return (
      <p className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-label text-[11px] leading-snug tracking-[0.08em] text-balance sm:text-label-sm">
        <span>{offer.title}</span>
        <span className="opacity-70">·</span>
        <span>Use code</span>
        <CouponHighlight code={offer.couponCode} tone="dark" />
      </p>
    );
  }

  return (
    <p className="font-label text-[11px] leading-snug tracking-[0.08em] text-balance sm:text-label-sm">
      <span className="sm:hidden">Free shipping above ₹499 · </span>
      <span className="hidden sm:inline">
        Skincare, Thoughtfully Yours. · Free shipping above ₹499 ·{" "}
      </span>
      Code{" "}
      <CouponHighlight code="WELCOME10" tone="dark" />
    </p>
  );
}
