import { z } from "zod";
import { newId, recalculateProductRating, store } from "@/lib/store";
import { jsonError, readSession } from "@/lib/auth";

const schema = z.object({
  productId: z.string(),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(3).max(80),
  body: z.string().trim().min(12).max(800),
  skinType: z.string().min(2),
  ageRange: z.string().min(2),
  concern: z.string().trim().min(2).max(60),
});

export async function POST(request: Request) {
  const session = await readSession();
  if (!session) return jsonError("Sign in to review.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Check the review.");

  const existing = store.reviews.find(
    (item) => item.productId === parsed.data.productId && item.userId === session.sub
  );
  if (existing) return jsonError("You have already reviewed this formula.");

  const purchased = store.orders.some(
    (order) =>
      order.userId === session.sub &&
      order.status !== "CANCELLED" &&
      ["PAID", "COD"].includes(order.paymentStatus) &&
      order.items.some((item) => item.productId === parsed.data.productId)
  );

  store.reviews.unshift({
    id: newId("rev"),
    ...parsed.data,
    userId: session.sub,
    author: session.name,
    verified: purchased,
    published: true,
    createdAt: new Date(),
  });

  recalculateProductRating(parsed.data.productId);

  return Response.json({ ok: true });
}
