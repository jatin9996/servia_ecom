export const FREE_SHIPPING_AT = 499;
export const SHIPPING_FEE = 49;
export const POINTS_EARN_RATE = 0.05;
export const MAX_POINTS_SHARE = 0.3;
export const GST_RATE = 0.18;

export type CouponRule = {
  code: string;
  type: "PERCENT" | "FLAT";
  value: number;
  minOrder: number;
  maxDiscount?: number | null;
};

export function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function shippingFor(
  merchandise: number,
  freeShippingAt = FREE_SHIPPING_AT,
  shippingFee = SHIPPING_FEE,
) {
  if (merchandise <= 0) return 0;
  return merchandise >= freeShippingAt ? 0 : shippingFee;
}

export function couponDiscount(subtotal: number, coupon: CouponRule | null) {
  if (!coupon || subtotal < coupon.minOrder) return 0;
  const raw =
    coupon.type === "PERCENT"
      ? Math.round((subtotal * coupon.value) / 100)
      : coupon.value;
  const capped =
    coupon.maxDiscount != null && coupon.maxDiscount > 0
      ? Math.min(raw, coupon.maxDiscount)
      : raw;
  return Math.min(subtotal, capped);
}

export function maxRedeemablePoints(subtotal: number, discount: number, available: number) {
  const base = Math.max(0, subtotal - discount);
  const cap = Math.floor(base * MAX_POINTS_SHARE);
  return Math.max(0, Math.min(available, cap, base));
}

export function quote(input: {
  subtotal: number;
  coupon: CouponRule | null;
  pointsRequested: number;
  pointsAvailable: number;
  freeShippingAt?: number;
  shippingFee?: number;
}) {
  const discount = couponDiscount(input.subtotal, input.coupon);
  const pointsUsed = maxRedeemablePoints(input.subtotal, discount, Math.max(0, input.pointsRequested && input.pointsAvailable ? Math.min(input.pointsRequested, input.pointsAvailable) : 0));
  const merchandise = Math.max(0, input.subtotal - discount - pointsUsed);
  const shipping = shippingFor(
    input.subtotal,
    input.freeShippingAt ?? FREE_SHIPPING_AT,
    input.shippingFee ?? SHIPPING_FEE,
  );
  const total = merchandise + shipping;
  const pointsEarned = Math.floor(merchandise * POINTS_EARN_RATE);
  const gst = Math.round(merchandise - merchandise / (1 + GST_RATE));
  return { discount, pointsUsed, merchandise, shipping, total, pointsEarned, gst };
}

export function gstOf(amount: number) {
  return Math.round(amount - amount / (1 + GST_RATE));
}
