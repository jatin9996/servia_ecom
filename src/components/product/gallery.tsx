"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ProductMedia } from "@/components/product/product-media";
import { MediaLightbox } from "@/components/product/media-lightbox";
import { cloudinaryVideoPosterUrl } from "@/lib/cloudinary-url";
import { mediaUrl } from "@/lib/media";

type GalleryIngredient = {
  name: string;
  concentration: string;
  benefit: string;
};

export type GalleryImageItem = {
  id?: string;
  url: string;
  alt?: string | null;
  sort?: number;
  resourceType?: string | null;
  posterUrl?: string | null;
  duration?: number | null;
  isPublic?: boolean;
};

function isVideoMedia(item?: GalleryImageItem | null) {
  if (!item?.url) return false;
  return (
    (item.resourceType || "").toLowerCase() === "video" ||
    /\.(mp4|webm)(\?|$)/i.test(item.url)
  );
}

function formatDuration(seconds?: number | null) {
  if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds <= 0) {
    return null;
  }
  const total = Math.round(seconds);
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function thumbSrcFor(item: GalleryImageItem) {
  if (item.posterUrl?.trim()) return item.posterUrl.trim();
  if (isVideoMedia(item)) return cloudinaryVideoPosterUrl(item.url) || null;
  return item.url;
}

export function ProductGallery({
  name,
  imageUrl,
  images = [],
  accent,
  mark,
  size = "",
  category = "",
  categoryLabel = "",
  badge = null,
  whenToUse = "",
  skinTypes = [],
  ingredients = [],
  showInfoTabs = true,
}: {
  name: string;
  imageUrl?: string | null;
  images?: GalleryImageItem[];
  accent: string;
  mark: string;
  size?: string;
  category?: string;
  categoryLabel?: string;
  badge?: string | null;
  whenToUse?: string;
  skinTypes?: string[];
  ingredients?: GalleryIngredient[];
  showInfoTabs?: boolean;
}) {
  // Build full ordered public media list with NO arbitrary count cap.
  const orderedMedia = useMemo<GalleryImageItem[]>(() => {
    const out: GalleryImageItem[] = [];
    const seen = new Set<string>();
    const pushItem = (item: GalleryImageItem) => {
      if (item.isPublic === false) return;
      const url = item.url?.trim();
      if (!url || seen.has(url)) return;
      seen.add(url);
      out.push({ ...item, url });
    };
    const sorted = [...images].sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0));
    sorted.forEach(pushItem);
    if (imageUrl && !seen.has(imageUrl.trim())) {
      const primaryItem: GalleryImageItem = { url: imageUrl.trim(), alt: name };
      return isVideoMedia(primaryItem) ? [...out, primaryItem] : [primaryItem, ...out];
    }
    return out;
  }, [imageUrl, images, name]);

  const count = orderedMedia.length;
  const [tab, setTab] = useState<"media" | "actives" | "routine">("media");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const thumbRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const thumbStripRef = useRef<HTMLDivElement | null>(null);
  const zoomTriggerRef = useRef<HTMLButtonElement | null>(null);

  const safeIndex = count > 0 ? Math.min(selectedIndex, count - 1) : 0;
  const activeItem = orderedMedia[safeIndex] ?? null;
  const activeIsVideo = isVideoMedia(activeItem);

  const goTo = useCallback(
    (next: number) => {
      if (count <= 0) return;
      const clamped = Math.max(0, Math.min(count - 1, next));
      setSelectedIndex(clamped);
      setTab("media");
    },
    [count],
  );

  const goPrev = useCallback(() => {
    if (count < 2) return;
    setSelectedIndex((idx) => (idx <= 0 ? count - 1 : idx - 1));
    setTab("media");
  }, [count]);

  const goNext = useCallback(() => {
    if (count < 2) return;
    setSelectedIndex((idx) => (idx >= count - 1 ? 0 : idx + 1));
    setTab("media");
  }, [count]);

  // Keep active thumbnail visible inside horizontal strip.
  useEffect(() => {
    const el = thumbRefs.current[safeIndex];
    if (el && typeof el.scrollIntoView === "function") {
      el.scrollIntoView({ behavior: "smooth", inline: "nearest", block: "nearest" });
    }
  }, [safeIndex, count]);

  const lightboxItems = useMemo(
    () =>
      orderedMedia.map((item) => ({
        url: mediaUrl(item.url),
        alt: item.alt || name,
        isVideo: isVideoMedia(item),
        posterUrl:
          mediaUrl(item.posterUrl) ||
          cloudinaryVideoPosterUrl(item.url) ||
          undefined,
      })),
    [orderedMedia, name],
  );

  const scrollThumbs = (dir: -1 | 1) => {
    thumbStripRef.current?.scrollBy({ left: dir * 220, behavior: "smooth" });
  };

  const flow = [
    { num: "01", title: "Cleanse", active: category === "cleanser" },
    { num: "02", title: "Treat", active: category === "serum" || category === "treatment" },
    { num: "03", title: "Moisturise", active: category === "moisturiser" },
    { num: "04", title: "Protect (AM)", active: category === "sunscreen" },
  ];

  const handleStageTouchStart = (event: React.TouchEvent) => {
    touchStartX.current = event.changedTouches[0]?.clientX ?? null;
  };
  const handleStageTouchEnd = (event: React.TouchEvent) => {
    const start = touchStartX.current;
    const end = event.changedTouches[0]?.clientX ?? null;
    touchStartX.current = null;
    if (start == null || end == null || count < 2) return;
    if (end - start > 42) goPrev();
    else if (start - end > 42) goNext();
  };

  const handleStageKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrev();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  return (
    <div className="flex w-full min-w-0 flex-col gap-3 lg:sticky lg:top-28">
      <div
        className="group relative h-[270px] w-full overflow-hidden rounded-md border border-outline-variant bg-surface-lowest sm:h-[330px] lg:h-[395px]"
        onTouchStart={tab === "media" ? handleStageTouchStart : undefined}
        onTouchEnd={tab === "media" ? handleStageTouchEnd : undefined}
        onKeyDown={tab === "media" ? handleStageKeyDown : undefined}
        tabIndex={count > 1 && tab === "media" ? 0 : undefined}
        aria-label={`${name} media viewer`}
      >
        {tab === "media" ? (
          <>
            {activeIsVideo && activeItem?.url ? (
              <video
                key={activeItem.url}
                className="h-full w-full bg-surface-low object-contain"
                controls
                playsInline
                preload="metadata"
                poster={
                  mediaUrl(activeItem.posterUrl) ||
                  cloudinaryVideoPosterUrl(activeItem.url) ||
                  undefined
                }
                controlsList="nodownload"
                aria-label={activeItem.alt || `${name} video`}
              >
                <source src={mediaUrl(activeItem.url)} />
              </video>
            ) : (
              <div
                className={`h-full w-full ${activeItem ? "cursor-zoom-in" : ""}`}
                onClick={() => {
                  if (activeItem) setLightboxOpen(true);
                }}
              >
                <ProductMedia
                  key={activeItem?.url ?? "fallback"}
                  src={activeItem?.url ?? null}
                  alt={activeItem?.alt || name}
                  accent={accent}
                  mark={mark}
                  category={category}
                  fallbackSize={220}
                  priority={safeIndex === 0}
                  variant="detail"
                  paddingClassName="p-3 sm:p-4"
                  sizes="(max-width: 1024px) 100vw, 45vw"
                />
              </div>
            )}

            {count > 1 ? (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrev();
                  }}
                  aria-label="Previous media item"
                  className="absolute left-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-outline-variant bg-surface-lowest/90 text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="material-symbols-outlined !text-[18px]" aria-hidden="true">
                    chevron_left
                  </span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNext();
                  }}
                  aria-label="Next media item"
                  className="absolute right-2 top-1/2 z-10 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full border border-outline-variant bg-surface-lowest/90 text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                >
                  <span className="material-symbols-outlined !text-[18px]" aria-hidden="true">
                    chevron_right
                  </span>
                </button>
                <span
                  aria-live="polite"
                  className={`absolute left-2.5 z-10 rounded-full border border-outline-variant bg-surface-lowest/90 px-2.5 py-0.5 font-mono text-[10px] tabular-nums text-on-surface ${
                    activeIsVideo ? "top-2.5" : "bottom-2.5"
                  }`}
                >
                  {safeIndex + 1} / {count}
                </span>
              </>
            ) : null}

            {activeItem && !activeIsVideo ? (
              <button
                ref={zoomTriggerRef}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxOpen(true);
                }}
                aria-label={`Enlarge ${name} image`}
                className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-outline-variant bg-surface-lowest/90 px-2.5 py-1 font-label text-[11px] text-on-surface shadow-sm transition-colors hover:border-primary hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="material-symbols-outlined !text-[15px]" aria-hidden="true">
                  zoom_in
                </span>
                <span className="hidden sm:inline">Zoom</span>
              </button>
            ) : null}
          </>
        ) : null}

        {showInfoTabs && tab === "actives" ? (
          <div className="flex h-full flex-col bg-surface-low p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-2.5">
              <span className="font-mono text-mono-sm uppercase text-secondary">
                Formula highlights
              </span>
              <span className="font-mono text-mono-md text-on-surface">{mark}</span>
            </div>
            <p className="mt-3 font-title text-title-md text-on-surface">{name}</p>
            <div className="mt-3 flex-1 space-y-2 overflow-auto">
              {ingredients.map((item) => (
                <div
                  key={item.name}
                  className="rounded-lg border border-outline-variant bg-surface-lowest p-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-title text-label-sm text-on-surface">{item.name}</span>
                    <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                      {item.concentration}
                    </span>
                  </div>
                  <p className="mt-1 font-body text-label-sm text-on-surface-variant">
                    {item.benefit}
                  </p>
                </div>
              ))}
            </div>
          </div>
        ) : null}

        {showInfoTabs && tab === "routine" ? (
          <div className="flex h-full flex-col bg-surface-low p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-2.5">
              <span className="font-mono text-mono-sm uppercase text-secondary">
                Regimen placement
              </span>
              <span className="rounded-full bg-surface-lowest px-2.5 py-0.5 font-label text-label-sm text-on-surface">
                {whenToUse || "Daily"}
              </span>
            </div>
            <p className="mt-3 font-title text-title-md text-on-surface">
              {badge ?? categoryLabel}
            </p>
            <p className="mt-1 font-body text-label-sm text-on-surface-variant">
              {skinTypes.length ? `Suited for ${skinTypes.join(", ")} skin` : "Daily skincare"}
              {size ? ` · ${size}` : ""}
            </p>
            <div className="mt-3 flex-1 space-y-2 overflow-auto">
              {flow.map((item) => (
                <div
                  key={item.num}
                  className={`flex items-center justify-between rounded-lg border px-4 py-2.5 font-label text-label-sm ${
                    item.active
                      ? "border-primary bg-primary text-primary-on"
                      : "border-outline-variant bg-surface-lowest text-on-surface-variant"
                  }`}
                >
                  <span>
                    {item.num} · {item.title}
                  </span>
                  {item.active ? (
                    <span className="rounded-full bg-primary-on px-2 py-0.5 font-mono text-[10px] font-medium text-primary">
                      This item
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      {/* Horizontal scrolling dynamic thumbnail strip — supports unlimited media */}
      {count > 1 ? (
        <div className="relative flex w-full min-w-0 items-center gap-1.5">
          {count > 5 ? (
            <button
              type="button"
              onClick={() => scrollThumbs(-1)}
              aria-label="Scroll thumbnails left"
              className="hidden h-8 w-7 shrink-0 place-items-center rounded border border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary hover:text-primary sm:grid"
            >
              <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
                chevron_left
              </span>
            </button>
          ) : null}
          <div
            ref={thumbStripRef}
            className="flex min-w-0 flex-1 gap-2 overflow-x-auto pb-1 [scrollbar-width:thin]"
            role="listbox"
            aria-label={`${name} gallery thumbnails`}
          >
            {orderedMedia.map((item, idx) => {
              const selected = tab === "media" && safeIndex === idx;
              const vid = isVideoMedia(item);
              const dur = vid ? formatDuration(item.duration) : null;
              return (
                <button
                  key={`${item.url}-${idx}`}
                  ref={(el) => {
                    thumbRefs.current[idx] = el;
                  }}
                  type="button"
                  role="option"
                  aria-selected={selected}
                  aria-label={
                    vid
                      ? `Play video ${idx + 1} of ${count} for ${name}`
                      : `View image ${idx + 1} of ${count} for ${name}`
                  }
                  onClick={() => goTo(idx)}
                  className={`relative h-[50px] w-[50px] shrink-0 overflow-hidden rounded-md border bg-surface-lowest transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:h-[62px] sm:w-[62px] ${
                    selected
                      ? "border-2 border-primary"
                      : "border-outline-variant hover:border-primary"
                  }`}
                >
                  <ProductMedia
                    src={thumbSrcFor(item)}
                    alt={item.alt || `${name} thumbnail ${idx + 1}`}
                    accent={accent}
                    mark={mark}
                    category={category}
                    fallbackSize={36}
                    paddingClassName="p-1"
                    variant="thumbnail"
                    sizes="64px"
                  />
                  {vid ? (
                    <span className="pointer-events-none absolute inset-0 z-10 grid place-items-center bg-black/35 text-white">
                      <span className="material-symbols-outlined !text-[20px]" aria-hidden="true">
                        play_circle
                      </span>
                      {dur ? (
                        <span className="absolute bottom-0.5 right-0.5 rounded bg-black/70 px-1 font-mono text-[8px] leading-tight text-white">
                          {dur}
                        </span>
                      ) : null}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
          {count > 5 ? (
            <button
              type="button"
              onClick={() => scrollThumbs(1)}
              aria-label="Scroll thumbnails right"
              className="hidden h-8 w-7 shrink-0 place-items-center rounded border border-outline-variant bg-surface-lowest text-on-surface-variant hover:border-primary hover:text-primary sm:grid"
            >
              <span className="material-symbols-outlined !text-[16px]" aria-hidden="true">
                chevron_right
              </span>
            </button>
          ) : null}
        </div>
      ) : null}

      {showInfoTabs ? (
        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "media", label: "Packaging" },
              { id: "actives", label: "Actives" },
              { id: "routine", label: "Step order" },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`rounded-lg border px-2 py-2 font-label text-[11px] transition-colors duration-state-change sm:px-3 sm:text-label-sm ${
                tab === item.id
                  ? "border-2 border-primary bg-surface-lowest text-primary"
                  : "border-outline-variant bg-surface-low text-on-surface hover:border-primary"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      ) : null}

      <MediaLightbox
        open={lightboxOpen}
        items={lightboxItems}
        index={safeIndex}
        onIndexChange={goTo}
        onClose={() => setLightboxOpen(false)}
        label={`${name} enlarged media view`}
        returnFocusRef={zoomTriggerRef}
      />
    </div>
  );
}
