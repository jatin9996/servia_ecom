"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Stars } from "@/components/product/stars";
import { MediaLightbox } from "@/components/product/media-lightbox";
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
  createdAt?: string | Date;
};

export type RatingBreakdown = {
  5: number;
  4: number;
  3: number;
  2: number;
  1: number;
};

const RATING_LABELS: Record<1 | 2 | 3 | 4 | 5, string> = {
  5: "5 star",
  4: "4 star",
  3: "3 star",
  2: "2 star",
  1: "1 star",
};

const PAGE_SIZE = 4;

function formatReviewDate(value?: string | Date) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function ReviewsList({
  reviews,
  ratingAvg,
  ratingCount,
  ratingBreakdown,
  productSlug,
}: {
  reviews: ReviewItem[];
  ratingAvg: number;
  ratingCount?: number;
  ratingBreakdown?: RatingBreakdown;
  productSlug?: string;
}) {
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [starFilter, setStarFilter] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<"recent" | "highest" | "lowest">("recent");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [remoteReviews, setRemoteReviews] = useState<ReviewItem[] | null>(null);
  const [remoteTotal, setRemoteTotal] = useState<number | null>(null);
  const [remoteHasMore, setRemoteHasMore] = useState(false);
  const [remotePage, setRemotePage] = useState(1);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [barsReady, setBarsReady] = useState(false);
  const [photoModal, setPhotoModal] = useState<{ url: string; alt: string } | null>(null);
  const photoTriggerRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => setBarsReady(true));
    return () => window.cancelAnimationFrame(id);
  }, []);

  const total = ratingCount ?? reviews.length;
  const usingServerFilters = Boolean(productSlug);
  const hasFilters = verifiedOnly || starFilter !== null;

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

  // Query full backend dataset whenever filter or sort changes on PDP.
  useEffect(() => {
    if (!productSlug) return;
    if (!hasFilters && sortBy === "recent") {
      setRemoteReviews(null);
      setRemoteTotal(null);
      setRemoteHasMore(false);
      setRemotePage(1);
      setVisibleCount(PAGE_SIZE);
      return;
    }
    let cancelled = false;
    setLoadingRemote(true);
    const params = new URLSearchParams({ page: "1", limit: String(PAGE_SIZE), sort: sortBy });
    if (starFilter !== null) params.set("rating", String(starFilter));
    if (verifiedOnly) params.set("verified", "true");
    fetch(`/api/products/${encodeURIComponent(productSlug)}/reviews?${params.toString()}`, {
      cache: "no-store",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload: { reviews?: ReviewItem[]; meta?: { total?: number; hasNext?: boolean } } | null) => {
        if (cancelled || !payload || !Array.isArray(payload.reviews)) return;
        setRemoteReviews(payload.reviews);
        setRemoteTotal(Number(payload.meta?.total ?? payload.reviews.length));
        setRemoteHasMore(Boolean(payload.meta?.hasNext));
        setRemotePage(1);
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [productSlug, hasFilters, starFilter, verifiedOnly, sortBy]);

  async function loadMore() {
    if (usingServerFilters && remoteReviews !== null) {
      if (!productSlug || !remoteHasMore) return;
      const nextPage = remotePage + 1;
      setLoadingRemote(true);
      const params = new URLSearchParams({
        page: String(nextPage),
        limit: String(PAGE_SIZE),
        sort: sortBy,
      });
      if (starFilter !== null) params.set("rating", String(starFilter));
      if (verifiedOnly) params.set("verified", "true");
      try {
        const res = await fetch(
          `/api/products/${encodeURIComponent(productSlug)}/reviews?${params.toString()}`,
          { cache: "no-store" },
        );
        const payload = (res.ok ? await res.json() : null) as {
          reviews?: ReviewItem[];
          meta?: { total?: number; hasNext?: boolean };
        } | null;
        if (payload && Array.isArray(payload.reviews)) {
          setRemoteReviews((prev) => {
            const seen = new Set((prev ?? []).map((item) => item.id));
            return [...(prev ?? []), ...payload.reviews!.filter((item) => !seen.has(item.id))];
          });
          setRemoteTotal(Number(payload.meta?.total ?? remoteTotal ?? 0));
          setRemoteHasMore(Boolean(payload.meta?.hasNext));
          setRemotePage(nextPage);
        }
      } finally {
        setLoadingRemote(false);
      }
      return;
    }

    const nextVisible = visibleCount + PAGE_SIZE;
    if (usingServerFilters && productSlug && nextVisible > reviews.length && reviews.length < total) {
      setLoadingRemote(true);
      try {
        const params = new URLSearchParams({
          page: "1",
          limit: String(Math.min(100, Math.max(PAGE_SIZE, nextVisible))),
          sort: "recent",
        });
        const res = await fetch(
          `/api/products/${encodeURIComponent(productSlug)}/reviews?${params.toString()}`,
          { cache: "no-store" },
        );
        const payload = (res.ok ? await res.json() : null) as {
          reviews?: ReviewItem[];
          meta?: { total?: number; hasNext?: boolean };
        } | null;
        if (payload && Array.isArray(payload.reviews)) {
          setRemoteReviews(payload.reviews);
          setRemoteTotal(Number(payload.meta?.total ?? total));
          setRemoteHasMore(Boolean(payload.meta?.hasNext));
          setRemotePage(1);
        }
      } finally {
        setLoadingRemote(false);
      }
      return;
    }
    setVisibleCount(nextVisible);
  }

  const filtered = useMemo(() => {
    if (remoteReviews !== null) return remoteReviews;
    const base = reviews.filter((r) => {
      if (verifiedOnly && !r.verified) return false;
      if (starFilter !== null && r.rating !== starFilter) return false;
      return true;
    });
    if (sortBy === "highest") return [...base].sort((a, b) => b.rating - a.rating);
    if (sortBy === "lowest") return [...base].sort((a, b) => a.rating - b.rating);
    return base;
  }, [remoteReviews, reviews, verifiedOnly, starFilter, sortBy]);

  const visible = remoteReviews !== null ? remoteReviews : filtered.slice(0, visibleCount);
  const displayTotal = remoteTotal ?? (hasFilters ? filtered.length : total);
  const hasMore =
    remoteReviews !== null
      ? remoteHasMore
      : visibleCount < filtered.length || (!hasFilters && reviews.length < total);

  useEffect(() => {
    if (remoteReviews === null) {
      setVisibleCount(PAGE_SIZE);
    }
  }, [verifiedOnly, starFilter, sortBy, remoteReviews]);

  if (reviews.length === 0) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <p className="font-title text-title-md text-on-surface">No reviews yet</p>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Be the first to share your experience with this product once published.
        </p>
      </div>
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
            {total} {total === 1 ? "review" : "reviews"}
          </p>
        </div>

        <div className="space-y-1.5 border-t border-outline-variant pt-4 sm:border-l sm:border-t-0 sm:pl-5 sm:pt-0">
          {breakdown.map((row) => {
            const pct = total ? Math.round((row.count / total) * 100) : 0;
            const active = starFilter === row.star;
            return (
              <button
                key={row.star}
                type="button"
                aria-pressed={active}
                onClick={() => setStarFilter((cur) => (cur === row.star ? null : row.star))}
                className={`flex w-full items-center gap-2 rounded-md px-1.5 py-1 text-left font-label text-label-sm transition-colors hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                  active ? "bg-surface-low ring-1 ring-primary" : ""
                }`}
              >
                <span className="w-12 shrink-0 text-on-surface-variant">{row.label}</span>
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-surface-container">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-surface-enter ease-surface-enter"
                    style={{ width: barsReady ? `${pct}%` : "0%" }}
                  />
                </div>
                <span className="w-16 shrink-0 text-right font-mono text-[11px] tabular-nums text-on-surface-variant">
                  {pct}% ({row.count})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
            Showing {visible.length} of {displayTotal}
            {loadingRemote ? " · Loading…" : ""}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={() => {
                setStarFilter(null);
                setVerifiedOnly(false);
              }}
              className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 font-label text-[11px] text-primary hover:border-primary"
            >
              Clear filters
            </button>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Sort reviews"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as "recent" | "highest" | "lowest")}
            className="rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 font-label text-label-sm text-on-surface focus:border-primary focus:outline-none"
          >
            <option value="recent">Most recent</option>
            <option value="highest">Highest rated</option>
            <option value="lowest">Lowest rated</option>
          </select>
          <button
            type="button"
            aria-pressed={verifiedOnly}
            onClick={() => setVerifiedOnly((v) => !v)}
            className={`rounded-full border px-3 py-1 font-label text-label-sm transition-colors duration-state-change ${
              verifiedOnly
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
            }`}
          >
            {verifiedOnly ? "✓ Verified buyers" : "Verified buyers"}
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-5 font-body text-body-md text-on-surface-variant">
          No reviews match the selected filter. Try clearing filters to see all reviews.
        </p>
      ) : (
        <div className="space-y-4">
          {visible.map((review) => {
            const dateLabel = formatReviewDate(review.createdAt);
            return (
              <article
                key={review.id}
                className="rounded-xl border border-outline-variant bg-surface-lowest p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Stars value={review.rating} />
                    <span className="font-label text-label-sm text-on-surface-variant">
                      {review.rating}.0
                    </span>
                    {dateLabel ? (
                      <span className="font-mono text-[10px] text-on-surface-variant">
                        · {dateLabel}
                      </span>
                    ) : null}
                  </div>
                  {review.verified ? (
                    <span className="rounded-full border border-outline-variant bg-surface-low px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] text-primary">
                      ✓ Verified purchase
                    </span>
                  ) : null}
                </div>
                <h3 className="mt-2.5 font-title text-title-lg text-on-surface">
                  {review.title}
                </h3>
                <p className="mt-1.5 font-body text-body-md leading-relaxed text-on-surface/85">
                  {review.body}
                </p>
                {review.photos && review.photos.length > 0 ? (
                  <div className="mt-3 flex flex-wrap gap-2">
                    {review.photos.map((photo) => {
                      const src = mediaUrl(photo);
                      return (
                        <button
                          key={photo}
                          type="button"
                          onClick={(event) => {
                            photoTriggerRef.current = event.currentTarget;
                            setPhotoModal({ url: src, alt: `Review photo from ${review.author}` });
                          }}
                          className="block overflow-hidden rounded-lg border border-outline-variant bg-surface-container transition-transform duration-state-change hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                          aria-label={`Enlarge review photo from ${review.author}`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={src}
                            alt={`Photo from ${review.author}`}
                            className="h-20 w-20 object-cover"
                            loading="lazy"
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : null}
                <p className="mt-3 font-mono text-mono-sm uppercase text-on-surface-variant">
                  {review.author}
                  {review.ageRange ? ` · ${review.ageRange}` : ""}
                  {review.skinType ? ` · ${review.skinType}` : ""}
                  {review.concern ? ` · ${review.concern}` : ""}
                </p>
              </article>
            );
          })}
        </div>
      )}

      {hasMore ? (
        <button
          type="button"
          disabled={loadingRemote}
          onClick={() => void loadMore()}
          className="btn-line w-full"
        >
          {loadingRemote ? "Loading reviews…" : "View more reviews"}
        </button>
      ) : null}

      <MediaLightbox
        open={Boolean(photoModal)}
        items={photoModal ? [{ url: photoModal.url, alt: photoModal.alt }] : []}
        index={0}
        onIndexChange={() => undefined}
        onClose={() => setPhotoModal(null)}
        label="Enlarged review photo"
        returnFocusRef={photoTriggerRef}
      />
    </div>
  );
}
