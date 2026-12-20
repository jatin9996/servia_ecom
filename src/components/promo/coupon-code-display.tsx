"use client";

export function CouponCodeDisplay({ code }: { code: string }) {
  return (
    <p className="offer-hero-code">
      <span className="offer-hero-code-label">Use coupon code</span>
      <span className="offer-hero-code-value">{code}</span>
    </p>
  );
}
