"use client";

import { useMemo, useState } from "react";
import { Stars } from "@/components/product/stars";

export type ReviewItem = {
  id: string;
  author: string;
  rating: number;
  title: string;
  body: string;
  skinType: string;
  ageRange: string;
  concern: string;
  verified: boolean;
};

export function ReviewsList({
  reviews,
  ratingAvg,
}: {
  reviews: ReviewItem[];
  ratingAvg: number;
}) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const breakdown = useMemo(() => {
    return [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));
  }, [reviews]);

  const filtered = verifiedOnly ? reviews.filter((r) => r.verified) : reviews;

  if (reviews.length === 0) {
    return (
      <p className="rounded-xl border border-outline-variant bg-surface-lowest p-6 font-body text-body-md text-on-surface-variant">
        No published reviews yet. Be the first to share your wear notes.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-5 rounded-xl border border-outline-variant bg-surface-lowest p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="sm:pr-5">
          <p className="font-headline text-headline-md tabular-nums text-on-surface">
            {ratingAvg.toFixed(1)}
          </p>
          <div className="mt-1">
            <Stars value={ratingAvg} />
          </div>
          <p className="mt-1 font-label text-label-sm text-on-surface-variant">
            Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="space-y-1.5 border-t border-outline-variant pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          {breakdown.map((row) => {
            const pct = reviews.length ? Math.round((row.count / reviews.length) * 100) : 0;
            return (
              <div key={row.star} className="flex items-center gap-2 font-label text-label-sm">
                <span className="w-7 text-on-surface-variant">{row.star}★</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-container">
                  <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                </div>
                <span className="w-6 text-right text-on-surface-variant">{row.count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
          Showing {filtered.length} {filtered.length === 1 ? "note" : "notes"}
        </p>
        <button
          type="button"
          onClick={() => setVerifiedOnly((v) => !v)}
          className={`rounded-full border px-3 py-1 font-label text-label-sm transition-colors duration-state-change ${
            verifiedOnly
              ? "border-primary bg-primary text-primary-on"
              : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
          }`}
        >
          {verifiedOnly ? "✓ Verified buyers only" : "Filter: Verified buyers"}
        </button>
      </div>

      {filtered.map((review) => (
        <article
          key={review.id}
          className="rounded-xl border border-outline-variant bg-surface-lowest p-5"
        >
          <div className="flex items-center justify-between gap-2">
            <Stars value={review.rating} />
            {review.verified ? (
              <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary">
                ✓ Verified purchase
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 font-title text-title-lg text-on-surface">{review.title}</h3>
          <p className="mt-2 font-body text-body-md leading-relaxed text-on-surface/85">
            {review.body}
          </p>
          <p className="mt-3 font-mono text-mono-sm uppercase text-on-surface-variant">
            {review.author} · {review.ageRange} · {review.skinType} · {review.concern}
          </p>
        </article>
      ))}
    </div>
  );
}
