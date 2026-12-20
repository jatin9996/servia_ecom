"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CouponSuccessMessage } from "@/components/promo/coupon-success-message";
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
  const copiedRef = useRef(false);
  const busyRef = useRef(false);

  const copy = useCallback(async () => {
    if (busyRef.current || copiedRef.current) return;
    busyRef.current = true;
    const copied = await copyText(code);
    if (!copied) {
      setStatus("error");
      onFailed();
      busyRef.current = false;
      return;
    }
    copiedRef.current = true;
    setStatus("copied");
    onCopied();
    busyRef.current = false;
  }, [code, onCopied, onFailed]);

  useEffect(() => {
    copiedRef.current = false;
    setStatus("idle");
  }, [code]);

  return (
    <div className="offer-copy-block">
      <button
        type="button"
        className={`offer-copy-button ${status === "copied" ? "is-copied" : ""}`}
        onClick={() => void copy()}
        aria-label={status === "copied" ? `Coupon code ${code} copied` : `Copy coupon code ${code}`}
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
      <CouponSuccessMessage status={status} />
    </div>
  );
}
