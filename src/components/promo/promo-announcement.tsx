"use client";

import { useEffect, useMemo, useState } from "react";
import { CouponHighlight } from "@/components/promo/coupon-highlight";
import type { Offer } from "@/lib/types";

type Announcement = {
  id: string;
  text: string;
  code?: string;
};

export function announcementsFromOffers(offers: Offer[], now = Date.now()): Announcement[] {
  return offers
    .filter((offer) => {
      if (!offer.title?.trim()) return false;
      if (offer.status && offer.status !== "PUBLISHED") return false;
      if (offer.startsAt) {
        const start = new Date(offer.startsAt).getTime();
        if (!Number.isNaN(start) && start > now) return false;
      }
      if (offer.endsAt) {
        const end = new Date(offer.endsAt).getTime();
        if (!Number.isNaN(end) && end < now) return false;
      }
      return true;
    })
    .map((offer) => ({
      id: offer.id,
      text: offer.couponCode ? `${offer.title} · Use code` : offer.title,
      code: offer.couponCode ?? undefined,
    }));
}

export function PromoAnnouncement() {
  const [offers, setOffers] = useState<Offer[]>([]);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/offers/active", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { offers?: Offer[] } | null) => {
        if (!cancelled) setOffers(data?.offers ?? []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const messages = useMemo(() => announcementsFromOffers(offers), [offers]);

  useEffect(() => {
    if (paused || messages.length < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setIndex((current) => (current + 1) % messages.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [messages.length, paused]);

  useEffect(() => {
    setIndex(0);
  }, [messages]);

  if (messages.length === 0) return null;

  return (
    <div className="bg-on-surface px-3 py-2 text-center text-white sm:px-gutter-md">
      <div
        className="promo-announcement"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div className="promo-announcement-track" aria-live="polite">
          {messages.map((message, messageIndex) => (
            <p
              key={message.id}
              className={`promo-announcement-item flex flex-wrap items-center justify-center gap-x-2 gap-y-1 font-label text-[11px] leading-snug tracking-[0.08em] text-balance sm:text-label-sm ${
                messageIndex === index ? "is-active" : ""
              }`}
              aria-hidden={messageIndex !== index}
            >
              <span>{message.text}</span>
              {message.code ? (
                <CouponHighlight code={message.code} tone="dark" />
              ) : null}
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}
