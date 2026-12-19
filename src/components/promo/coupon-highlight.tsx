"use client";

import { memo, useCallback, useEffect, useRef, useState } from "react";

type CouponHighlightProps = {
  code: string;
  tone?: "light" | "dark";
  className?: string;
};

export const CouponHighlight = memo(function CouponHighlight({
  code,
  tone = "light",
  className = "",
}: CouponHighlightProps) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const input = document.createElement("textarea");
      input.value = code;
      input.setAttribute("readonly", "");
      input.style.position = "absolute";
      input.style.left = "-9999px";
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      document.body.removeChild(input);
    }
    setCopied(true);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  }, [code]);

  return (
    <span
      className={`coupon-highlight coupon-highlight-${tone} ${className}`.trim()}
    >
      <span className="coupon-highlight-code">{code}</span>
      <button
        type="button"
        className="coupon-highlight-copy"
        onPointerDown={(event) => event.stopPropagation()}
        onClick={(event) => {
          event.stopPropagation();
          void copy();
        }}
        aria-label={`Copy coupon code ${code}`}
      >
        {copied ? "Copied" : "Copy"}
      </button>
      <span
        className={`coupon-highlight-feedback ${copied ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        Copied Successfully!
      </span>
    </span>
  );
});
