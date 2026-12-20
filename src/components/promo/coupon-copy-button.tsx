"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { copyText } from "@/lib/clipboard";

export function CouponCopyButton({
  code,
  onCopied,
  onFailed,
}: {
  code: string;
  onCopied: () => void;
  onFailed: () => void;
}) {
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const busyRef = useRef(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const copy = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    const copied = await copyText(code);
    if (!copied) {
      setStatus("error");
      onFailed();
      busyRef.current = false;
      return;
    }
    setStatus("copied");
    onCopied();
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStatus("idle");
      busyRef.current = false;
    }, 2200);
  }, [code, onCopied, onFailed]);

  return (
    <div className="offer-copy-block">
      <button
        type="button"
        className={`offer-copy-button ${status === "copied" ? "is-copied" : ""}`}
        onClick={() => void copy()}
        aria-label={`Copy coupon code ${code}`}
      >
        {status === "copied" ? (
          <>
            <span className="offer-copy-check" aria-hidden="true">
              ✓
            </span>
            COPIED!
          </>
        ) : (
          "COPY COUPON CODE"
        )}
      </button>
      <p
        className={`offer-copy-feedback ${status !== "idle" ? "is-visible" : ""} ${
          status === "error" ? "is-error" : ""
        }`}
        role="status"
      >
        {status === "copied"
          ? "Coupon copied successfully!"
          : status === "error"
            ? "Could not copy the coupon. Please copy the code manually."
            : ""}
      </p>
    </div>
  );
}
