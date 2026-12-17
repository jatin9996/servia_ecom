import { randomBytes } from "crypto";
import productsData from "@/data/products.json";
import reviewsData from "@/data/reviews.json";
import couponsData from "@/data/coupons.json";
import usersData from "@/data/users.json";
import ordersData from "@/data/orders.json";
import inquiriesData from "@/data/inquiries.json";
import type {
  Address,
  Coupon,
  Inquiry,
  Order,
  Product,
  Review,
  User,
} from "@/lib/types";

type JsonStore = {
  products: Product[];
  reviews: Review[];
  coupons: Coupon[];
  users: User[];
  orders: Order[];
  inquiries: Inquiry[];
};

function uid(prefix: string) {
  return `${prefix}_${randomBytes(6).toString("hex")}`;
}

function loadInitialStore(): JsonStore {
  return {
    products: structuredClone(productsData) as Product[],
    reviews: reviewsData.map((r) => ({ ...r, createdAt: new Date(r.createdAt) })),
    coupons: couponsData.map((c) => ({
      ...c,
      expiresAt: c.expiresAt ? new Date(c.expiresAt) : null,
      createdAt: new Date(c.createdAt),
    })),
    users: usersData.map((u) => ({
      ...u,
      role: u.role === "ADMIN" ? "ADMIN" : "CUSTOMER",
      addresses: structuredClone(u.addresses) as Address[],
      createdAt: new Date(u.createdAt),
    })),
    orders: ordersData.map((o) => ({
      ...o,
      status: o.status as Order["status"],
      address: structuredClone(o.address),
      items: structuredClone(o.items),
      createdAt: new Date(o.createdAt),
    })),
    inquiries: inquiriesData.map((i) => ({
      ...i,
      createdAt: new Date(i.createdAt),
    })),
  };
}

const globalForStore = globalThis as unknown as { seraviaStore?: JsonStore };

export const store: JsonStore =
  globalForStore.seraviaStore ?? loadInitialStore();

if (process.env.NODE_ENV !== "production") {
  globalForStore.seraviaStore = store;
}

export function newId(prefix: string) {
  return uid(prefix);
}

export function recalculateProductRating(productId: string) {
  const product = store.products.find((p) => p.id === productId);
  if (!product) return;
  const published = store.reviews.filter(
    (r) => r.productId === productId && r.published
  );
  product.ratingCount = published.length;
  product.ratingAvg =
    published.length > 0
      ? published.reduce((sum, r) => sum + r.rating, 0) / published.length
      : 0;
}
