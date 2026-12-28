"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type LightboxMediaItem = {
  url: string;
  alt: string;
  isVideo?: boolean;
  posterUrl?: string;
};

export function MediaLightbox({
  open,
  items,
  index,
  onIndexChange,
  onClose,
  label,
  returnFocusRef,
}: {
  open: boolean;
  items: LightboxMediaItem[];
  index: number;
  onIndexChange: (next: number) => void;
  onClose: () => void;
  label: string;
  returnFocusRef?: React.RefObject<HTMLElement | null>;
}) {
  const [mounted, setMounted] = useState(false);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const touchStartX = useRef<number | null>(null);
  const prevOpenRef = useRef(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const count = items.length;
  const safeIndex = count > 0 ? Math.max(0, Math.min(count - 1, index)) : 0;
  const active = items[safeIndex] ?? null;

  useEffect(() => {
    if (!open) {
      if (prevOpenRef.current) {
        prevOpenRef.current = false;
        returnFocusRef?.current?.focus?.({ preventScroll: true });
      }
      return;
    }

    prevOpenRef.current = true;
    const savedOverflow = document.body.style.overflow;
    const savedPaddingRight = document.body.style.paddingRight;
    const scrollbarW = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = "hidden";
    if (scrollbarW > 0) document.body.style.paddingRight = `${scrollbarW}px`;

    const focusTimer = window.requestAnimationFrame(() => {
      closeBtnRef.current?.focus({ preventScroll: true });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      } else if (event.key === "ArrowLeft" && count > 1) {
        event.preventDefault();
        onIndexChange(safeIndex <= 0 ? count - 1 : safeIndex - 1);
      } else if (event.key === "ArrowRight" && count > 1) {
        event.preventDefault();
        onIndexChange(safeIndex >= count - 1 ? 0 : safeIndex + 1);
      } else if (event.key === "Tab" && dialogRef.current) {
        const focusables = dialogRef.current.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], video[controls], [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.cancelAnimationFrame(focusTimer);
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = savedOverflow;
      document.body.style.paddingRight = savedPaddingRight;
    };
  }, [open, safeIndex, count, onClose, onIndexChange, returnFocusRef]);

  if (!mounted || !open || !active) return null;

  return createPortal(
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={label}
      data-seravia-lightbox="open"
      className="fixed inset-0 z-[100] flex h-[100dvh] w-[100dvw] flex-col items-center justify-center bg-black/85 p-4 sm:p-6"
      onClick={onClose}
      onTouchStart={(event) => {
        touchStartX.current = event.changedTouches[0]?.clientX ?? null;
      }}
      onTouchEnd={(event) => {
        const start = touchStartX.current;
        const end = event.changedTouches[0]?.clientX ?? null;
        touchStartX.current = null;
        if (start == null || end == null || count < 2) return;
        if (end - start > 42) onIndexChange(safeIndex <= 0 ? count - 1 : safeIndex - 1);
        else if (start - end > 42) onIndexChange(safeIndex >= count - 1 ? 0 : safeIndex + 1);
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClose();
        }}
        aria-label="Close enlarged view"
        className="fixed right-3 top-3 z-[102] grid h-10 w-10 place-items-center rounded-full border border-white/25 bg-surface-lowest text-on-surface shadow-md transition-colors hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:right-5 sm:top-5"
      >
        <span className="material-symbols-outlined !text-[20px]" aria-hidden="true">
          close
        </span>
      </button>

      {count > 1 ? (
        <>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onIndexChange(safeIndex <= 0 ? count - 1 : safeIndex - 1);
            }}
            aria-label="Previous media item"
            className="fixed left-3 top-1/2 z-[102] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-surface-lowest/95 text-on-surface shadow-md transition-colors hover:bg-surface-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:left-5"
          >
            <span className="material-symbols-outlined !text-[22px]" aria-hidden="true">
              chevron_left
            </span>
          </button>
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onIndexChange(safeIndex >= count - 1 ? 0 : safeIndex + 1);
            }}
            aria-label="Next media item"
            className="fixed right-3 top-1/2 z-[102] grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full border border-white/25 bg-surface-lowest/95 text-on-surface shadow-md transition-colors hover:bg-surface-lowest focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:right-5"
          >
            <span className="material-symbols-outlined !text-[22px]" aria-hidden="true">
              chevron_right
            </span>
          </button>
        </>
      ) : null}

      <div
        className="relative flex max-h-[85dvh] max-w-[92dvw] items-center justify-center"
        onClick={(event) => event.stopPropagation()}
      >
        {active.isVideo ? (
          <video
            key={`lb-${active.url}`}
            className="max-h-[85dvh] max-w-[90dvw] rounded-md bg-black object-contain"
            controls
            playsInline
            preload="metadata"
            poster={active.posterUrl || undefined}
          >
            <source src={active.url} />
          </video>
        ) : (
          /* eslint-disable-next-line @next/next/no-img-element */
          <img
            src={active.url}
            alt={active.alt}
            data-lightbox-img="true"
            className="max-h-[85dvh] max-w-[90dvw] rounded-md bg-surface-lowest object-contain p-2 shadow-2xl"
          />
        )}
      </div>

      {count > 1 ? (
        <p className="mt-3 rounded-full bg-black/60 px-3 py-1 font-mono text-mono-sm text-white">
          {safeIndex + 1} / {count}
        </p>
      ) : null}
    </div>,
    document.body,
  );
}
