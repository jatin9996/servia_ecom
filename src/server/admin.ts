import { z } from "zod";
import type { OrderStatus } from "@/lib/types";
import { newId, store } from "@/lib/store";
import { readSession } from "@/lib/auth";
import { restoreOrder } from "@/server/checkout";

export async function requireAdmin() {
  const session = await readSession();
  if (!session || session.role !== "ADMIN") return null;
  return session;
}

export const productSchema = z.object({
  name: z.string().trim().min(2),
  slug: z.string().trim().min(2).regex(/^[a-z0-9-]+$/),
  concernLine: z.string().trim().min(2),
  description: z.string().trim().min(12),
  howToUse: z.string().trim().min(12),
  doctorNote: z.string().trim().min(12),
  price: z.number().int().positive(),
  mrp: z.number().int().positive(),
  sku: z.string().trim().min(3),
  stock: z.number().int().nonnegative(),
  category: z.string().min(2),
  concerns: z.array(z.string()).min(1),
  skinTypes: z.array(z.string()).min(1),
  pairsWith: z.array(z.string()).default([]),
  accent: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
  mark: z.string().min(1),
  size: z.string().min(1),
  whenToUse: z.string().min(2),
  badge: z.string().optional().nullable(),
  featured: z.number().int().default(50),
  active: z.boolean().default(true),
  ingredients: z
    .array(
      z.object({
        name: z.string().min(2),
        concentration: z.string().min(1),
        benefit: z.string().min(4),
      })
    )
    .min(1),
});

export async function saveProduct(
  input: z.infer<typeof productSchema>,
  id?: string
) {
  const { ingredients, badge, ...data } = input;
  const duplicate = store.products.find(
    (p) => p.id !== id && (p.slug === data.slug || p.sku === data.sku)
  );
  if (duplicate) {
    throw new Error("Slug or SKU is already in use.");
  }

  const mappedIngredients = ingredients.map((ingredient, index) => ({
    id: newId("ing"),
    ...ingredient,
    sort: index,
  }));

  if (id) {
    const existing = store.products.find((p) => p.id === id);
    if (!existing) throw new Error("Product not found.");
    Object.assign(existing, data, {
      badge: badge || null,
      ingredients: mappedIngredients,
    });
    return existing;
  }

  const created = {
    id: newId("prod"),
    ...data,
    badge: badge || null,
    ratingAvg: 0,
    ratingCount: 0,
    ingredients: mappedIngredients,
  };
  store.products.push(created);
  return created;
}

const statuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PACKED",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

export async function setOrderStatus(id: string, status: string) {
  if (!statuses.includes(status as OrderStatus)) {
    throw new Error("Unknown status.");
  }
  const order = store.orders.find((o) => o.id === id);
  if (!order) throw new Error("Order not found.");
  if (status === "CANCELLED") {
    await restoreOrder(order.id);
    return;
  }
  if (order.status === "CANCELLED") {
    throw new Error("A cancelled order cannot be reopened.");
  }
  order.status = status as OrderStatus;
}
