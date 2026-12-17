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
    const counts = [5, 4, 3, 2, 1].map((star) => ({
      star,
      count: reviews.filter((r) => r.rating === star).length,
    }));
    return counts;
  }, [reviews]);

  const filtered = verifiedOnly
    ? reviews.filter((r) => r.verified)
    : reviews;

  if (reviews.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-paper p-6 text-sm text-stone">
        No published reviews yet. Be the first to share your wear notes.
      </p>
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-5 rounded-xl border border-line bg-paper p-5 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="sm:pr-5">
          <p className="font-serif text-4xl text-ink">{ratingAvg.toFixed(1)}</p>
          <div className="mt-1">
            <Stars value={ratingAvg} />
          </div>
          <p className="mt-1 text-xs text-stone">
            Based on {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="space-y-1.5 border-t border-line pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          {breakdown.map((row) => {
            const pct = reviews.length
              ? Math.round((row.count / reviews.length) * 100)
              : 0;
            return (
              <div key={row.star} className="flex items-center gap-2 text-xs">
                <span className="w-7 text-stone">{row.star}★</span>
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-sand">
                  <div
                    className="h-full rounded-full bg-clay"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-6 text-right text-stone">{row.count}</span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <p className="text-xs uppercase tracking-[0.14em] text-stone">
          Showing {filtered.length} {filtered.length === 1 ? "note" : "notes"}
        </p>
        <button
          type="button"
          onClick={() => setVerifiedOnly((v) => !v)}
          className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
            verifiedOnly
              ? "border-clay bg-clay text-ivory"
              : "border-line bg-paper text-ink hover:border-ink"
          }`}
        >
          {verifiedOnly ? "✓ Verified buyers only" : "Filter: Verified buyers"}
        </button>
      </div>

      {filtered.map((review) => (
        <article key={review.id} className="rounded-xl border border-line bg-paper p-5">
          <div className="flex items-center justify-between gap-2">
            <Stars value={review.rating} />
            {review.verified ? (
              <span className="rounded-full border border-line bg-sand px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-[0.12em] text-sage">
                ✓ Verified purchase
              </span>
            ) : null}
          </div>
          <h3 className="mt-3 font-serif text-2xl text-ink">{review.title}</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/85">{review.body}</p>
          <p className="mt-3 text-xs uppercase tracking-[0.14em] text-stone">
            {review.author} · {review.ageRange} · {review.skinType} · {review.concern}
          </p>
        </article>
      ))}
    </div>
  );
}
