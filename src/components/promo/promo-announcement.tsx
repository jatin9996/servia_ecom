"use client";

import { useEffect, useMemo, useState } from "react";
import { CouponHighlight } from "@/components/promo/coupon-highlight";
import type { Offer } from "@/lib/types";

type Announcement = {
  id: string;
  text: string;
  code?: string;
};

const FALLBACK: Announcement[] = [
  {
    id: "welcome",
    text: "Welcome to Seravia · Get 10% off on your first order · Use code",
    code: "WELCOME10",
  },
  {
    id: "shipping",
    text: "Free shipping on orders above ₹499 · Shop the collection",
  },
  {
    id: "care",
    text: "Named actives, clear guidance, everyday wear",
  },
];

function fromOffers(offers: Offer[]): Announcement[] {
  const offerMessages = offers
    .filter((offer) => offer.title)
    .map((offer) => ({
      id: offer.id,
      text: offer.couponCode
        ? `${offer.title} · Use code`
        : offer.title,
      code: offer.couponCode ?? undefined,
    }));

  const messages: Announcement[] = [
    ...offerMessages,
    {
      id: "welcome-fallback",
      text: "Welcome to Seravia · First order care · Use code",
      code: offerMessages.some((item) => item.code === "WELCOME10")
        ? undefined
        : "WELCOME10",
    },
    {
      id: "shipping",
      text: "Free shipping on orders above ₹499",
    },
  ];
  return messages;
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

  const messages = useMemo(
    () => (offers.length > 0 ? fromOffers(offers) : FALLBACK),
    [offers],
  );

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

  const active = messages[index] ?? messages[0];

  return (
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
      {!active ? (
        <p className="font-label text-[11px] tracking-[0.08em] sm:text-label-sm">
          Welcome to Seravia
        </p>
      ) : null}
    </div>
  );
}
