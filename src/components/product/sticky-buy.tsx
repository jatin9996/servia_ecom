"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { inr } from "@/lib/pricing";
import { useCart, type BagItem } from "@/components/cart/cart-context";
import { useToast } from "@/components/site/toast-context";

export function StickyBuyBar({ product }: { product: Omit<BagItem, "qty"> }) {
  const { add } = useCart();
  const { show } = useToast();
  const [mounted, setMounted] = useState(false);
  const [added, setAdded] = useState(false);
  const [primaryVisible, setPrimaryVisible] = useState(true);
  const [overlayOpen, setOverlayOpen] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);
  const soldOut = product.stock < 1;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    const target = document.getElementById("pdp-primary-purchase");
    if (!target || typeof IntersectionObserver === "undefined") {
      setPrimaryVisible(false);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        setPrimaryVisible(Boolean(entry?.isIntersecting));
      },
      { threshold: 0.2 },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const syncOverlay = () => {
      const hasDialog = Boolean(
        document.querySelector('[role="dialog"], [data-seravia-lightbox="open"]'),
      );
      setOverlayOpen(hasDialog);
    };
    syncOverlay();
    const observer = new MutationObserver(syncOverlay);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onFocusIn = (event: FocusEvent) => {
      const tag = (event.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") {
        setInputFocused(true);
      }
    };
    const onFocusOut = () => setInputFocused(false);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    return () => {
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
    };
  }, []);

  if (!mounted || primaryVisible || overlayOpen || inputFocused) return null;

  return createPortal(
    <div
      data-sticky-buy="visible"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant bg-surface-lowest/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 shadow-sheet backdrop-blur-md lg:hidden"
    >
      <div className="mx-auto flex max-w-page items-center justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="font-mono text-base font-medium tabular-nums text-on-surface">
            {inr(product.price)}
          </p>
          <p className="truncate font-label text-[11px] text-on-surface-variant">
            {soldOut ? "Out of stock" : product.size || product.name}
          </p>
        </div>
        <button
          type="button"
          disabled={soldOut || added}
          className={`shrink-0 px-5 py-2.5 text-xs transition-transform duration-state-change disabled:cursor-not-allowed disabled:opacity-60 ${
            added ? "btn-dark scale-[0.98]" : "btn active:scale-[0.98]"
          }`}
          onClick={() => {
            if (soldOut || added) return;
            add(product, 1);
            show(`Added ${product.name} to cart`);
            setAdded(true);
            window.setTimeout(() => setAdded(false), 1500);
          }}
        >
          {soldOut ? "Unavailable" : added ? "Added ✓" : "Add to cart"}
        </button>
      </div>
    </div>,
    document.body,
  );
}
