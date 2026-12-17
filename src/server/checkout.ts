import { createHmac, randomBytes } from "crypto";
import type { Coupon, Order } from "@/lib/types";
import { newId, store } from "@/lib/store";
import { quote, type CouponRule } from "@/lib/pricing";

export type AddressInput = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state: string;
  pincode: string;
};

export type CheckoutInput = {
  items: { productId: string; qty: number }[];
  email: string;
  address: AddressInput;
  note?: string;
  couponCode?: string;
  pointsToUse?: number;
  paymentMethod: "ONLINE" | "COD";
  userId?: string | null;
};

function asRule(coupon: Coupon | null): CouponRule | null {
  if (!coupon || !coupon.active) return null;
  if (coupon.expiresAt && coupon.expiresAt.getTime() < Date.now()) return null;
  if (coupon.type !== "PERCENT" && coupon.type !== "FLAT") return null;
  return {
    code: coupon.code,
    type: coupon.type,
    value: coupon.value,
    minOrder: coupon.minOrder,
  };
}

export async function findCoupon(code?: string) {
  if (!code) return null;
  const normalized = code.trim().toUpperCase();
  const coupon = store.coupons.find((c) => c.code === normalized) ?? null;
  return asRule(coupon);
}

export function orderNumber() {
  return `SRV-${randomBytes(4).toString("hex").toUpperCase()}`;
}

export function razorpayConfigured() {
  return Boolean(
    process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET
  );
}

async function razorpayOrder(amountInRupees: number, receipt: string) {
  const Razorpay = (await import("razorpay")).default;
  const client = new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID as string,
    key_secret: process.env.RAZORPAY_KEY_SECRET as string,
  });
  const created = await client.orders.create({
    amount: amountInRupees * 100,
    currency: "INR",
    receipt,
  });
  return created.id;
}

export async function placeOrder(input: CheckoutInput) {
  if (!input.items.length) throw new Error("Your bag is empty.");
  const ids = new Set(input.items.map((item) => item.productId));
  const products = store.products.filter((p) => ids.has(p.id) && p.active);
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines = input.items.map((item) => {
    const product = byId.get(item.productId);
    const qty = Math.floor(item.qty);
    if (!product || qty < 1) {
      throw new Error("A product in your bag is no longer available.");
    }
    if (qty > product.stock) {
      throw new Error(`${product.name} has only ${product.stock} left.`);
    }
    return { product, qty, price: product.price };
  });

  const subtotal = lines.reduce((sum, line) => sum + line.price * line.qty, 0);
  const coupon = await findCoupon(input.couponCode);
  if (input.couponCode && !coupon) throw new Error("That code is not active.");

  const user = input.userId
    ? store.users.find((u) => u.id === input.userId) ?? null
    : null;
  const available = user?.points ?? 0;
  const priced = quote({
    subtotal,
    coupon,
    pointsRequested: user ? input.pointsToUse ?? 0 : 0,
    pointsAvailable: available,
  });

  const number = orderNumber();
  const online = input.paymentMethod === "ONLINE";
  let razorpayOrderId: string | null = null;
  if (online && razorpayConfigured()) {
    razorpayOrderId = await razorpayOrder(priced.total, number);
  }

  for (const line of lines) {
    if (line.product.stock < line.qty) {
      throw new Error(`${line.product.name} just sold out.`);
    }
  }
  if (user && priced.pointsUsed > user.points) {
    throw new Error("Seravia Points could not be applied.");
  }

  for (const line of lines) {
    line.product.stock -= line.qty;
  }
  if (user && priced.pointsUsed > 0) {
    user.points -= priced.pointsUsed;
  }

  const order: Order = {
    id: newId("ord"),
    orderNumber: number,
    userId: user?.id ?? null,
    email: input.email,
    status: online ? "PENDING" : "CONFIRMED",
    paymentMethod: online ? "RAZORPAY" : "COD",
    paymentStatus: online ? "PENDING" : "COD",
    razorpayOrderId,
    razorpayPaymentId: null,
    subtotal,
    discount: priced.discount,
    pointsUsed: priced.pointsUsed,
    shipping: priced.shipping,
    total: priced.total,
    pointsEarned: user ? priced.pointsEarned : 0,
    pointsCredited: Boolean(!online && user && priced.pointsEarned > 0),
    couponCode: coupon?.code ?? null,
    note: input.note ?? null,
    address: { ...input.address },
    items: lines.map((line) => ({
      id: newId("oi"),
      productId: line.product.id,
      name: line.product.name,
      price: line.price,
      qty: line.qty,
    })),
    createdAt: new Date(),
  };

  store.orders.unshift(order);

  if (user && !online && priced.pointsEarned > 0) {
    user.points += priced.pointsEarned;
  }

  return {
    order,
    mode: online ? (razorpayConfigured() ? "razorpay" : "demo") : "cod",
    key:
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      process.env.RAZORPAY_KEY_ID ||
      "",
    amount: priced.total * 100,
    currency: "INR",
  };
}

export async function markPaid(orderNumberValue: string, paymentId: string) {
  const order = store.orders.find((o) => o.orderNumber === orderNumberValue);
  if (!order) throw new Error("Order not found.");
  if (order.paymentStatus === "PAID") return order;
  if (order.status === "CANCELLED") throw new Error("This order was cancelled.");

  if (order.paymentStatus === "PENDING") {
    order.paymentStatus = "PAID";
    order.status = "CONFIRMED";
    order.razorpayPaymentId = paymentId;
    order.pointsCredited = order.pointsEarned > 0;

    if (order.userId && order.pointsEarned > 0) {
      const user = store.users.find((u) => u.id === order.userId);
      if (user) {
        user.points += order.pointsEarned;
      }
    }
  }
  return order;
}

export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string
) {
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!secret) return false;
  const expected = createHmac("sha256", secret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");
  return expected === signature;
}

export async function restoreOrder(orderId: string) {
  const order = store.orders.find((o) => o.id === orderId);
  if (!order || order.status === "CANCELLED") return;

  for (const item of order.items) {
    const product = store.products.find((p) => p.id === item.productId);
    if (product) product.stock += item.qty;
  }

  const user = order.userId
    ? store.users.find((u) => u.id === order.userId)
    : null;
  if (user) {
    if (order.pointsUsed > 0) {
      user.points += order.pointsUsed;
    }
    if (order.pointsCredited && order.pointsEarned > 0) {
      user.points = Math.max(0, user.points - order.pointsEarned);
    }
  }

  order.status = "CANCELLED";
  order.paymentStatus =
    order.paymentStatus === "PAID" ? "REFUNDED" : "CANCELLED";
}
