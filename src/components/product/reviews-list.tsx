"use client";

import { useEffect, useMemo, useState } from "react";
import { Stars } from "@/components/product/stars";
import { mediaUrl } from "@/lib/media";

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
  photos?: string[];
};

export type RatingBreakdown = {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
};

const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  5: "Excellent",
  4: "Good",
  3: "Average",
  2: "Fair",
  1: "Poor",
};

const PAGE_SIZE = 4;

export function ReviewsList({
  reviews,
  ratingAvg,
  ratingCount,
  ratingBreakdown,
}: {
  reviews: ReviewItem[];
  ratingAvg: number;
  ratingCount?: number;
  ratingBreakdown?: RatingBreakdown;
}) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [barsReady, setBarsReady] = useState(false);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setBarsReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const total = ratingCount ?? reviews.length;

  const breakdown = useMemo(() => {
    const fromApi = ratingBreakdown;
    return ([5, 4, 3, 2, 1] as const).map((star) => ({
      star,
      label: RATING_LABELS[star],
      count:
        fromApi?.[star] ??
        reviews.filter((review) => review.rating === star).length,
    }));
  }, [ratingBreakdown, reviews]);

  const filtered = verifiedOnly ? reviews.filter((r) => r.verified) : reviews;
  const visible = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [verifiedOnly]);

  if (reviews.length === 0) {
    return (
      <p className="rounded-xl border border-outline-variant bg-surface-lowest p-6 font-body text-body-md text-on-surface-variant">
        No published reviews yet. Be the first to share your wear notes — a photo is
        required with every rating.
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
            Based on {total} {total === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="space-y-2 border-t border-outline-variant pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          {breakdown.map((row) => {
            const pct = total ? Math.round((row.count / total) * 100) : 0;
            return (
              <div
                key={row.star}
                className="flex items-center gap-2 font-label text-label-sm"
              >
                <span className="w-[4.75rem] shrink-0 text-on-surface-variant">
                  {row.label}
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-surface-enter ease-surface-enter"
                    style={{ width: barsReady ? `${pct}%` : "0%" }}
                  />
                </div>
                <span className="w-8 text-right tabular-nums text-on-surface-variant">
                  {pct}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
          Showing {visible.length} of {filtered.length}{" "}
          {filtered.length === 1 ? "note" : "notes"}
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

      <div className="space-y-4 transition-opacity duration-surface-enter">
        {visible.map((review) => (
          <article
            key={review.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-5 transition-opacity duration-surface-enter"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <Stars value={review.rating} />
                <span className="font-label text-label-sm text-on-surface-variant">
                  {RATING_LABELS[review.rating as 1 | 2 | 3 | 4 | 5] ?? "Rated"}
                </span>
              </div>
              {review.verified ? (
                <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary">
                  ✓ Verified purchase
                </span>
              ) : null}
            </div>
            <h3 className="mt-3 font-title text-title-lg text-on-surface">
              {review.title}
            </h3>
            <p className="mt-2 font-body text-body-md leading-relaxed text-on-surface/85">
              {review.body}
            </p>
            {review.photos && review.photos.length > 0 ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {review.photos.map((photo) => (
                  <a
                    key={photo}
                    href={mediaUrl(photo)}
                    target="_blank"
                    rel="noreferrer"
                    className="block overflow-hidden rounded-lg border border-outline-variant bg-surface-container transition-transform duration-state-change hover:scale-[1.02]"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={mediaUrl(photo)}
                      alt={`Photo from ${review.author}`}
                      className="h-20 w-20 object-cover"
                      loading="lazy"
                    />
                  </a>
                ))}
              </div>
            ) : null}
            <p className="mt-3 font-mono text-mono-sm uppercase text-on-surface-variant">
              {review.author} · {review.ageRange} · {review.skinType} ·{" "}
              {review.concern}
            </p>
          </article>
        ))}
      </div>

      {hasMore ? (
        <button
          type="button"
          onClick={() => setVisibleCount((count) => count + PAGE_SIZE)}
          className="btn-line w-full"
        >
          View more reviews
        </button>
      ) : null}
    </div>
  );
}
