import { z } from "zod";
import { recalculateProductRating, store } from "@/lib/store";
import { jsonError } from "@/lib/auth";
import { requireAdmin } from "@/server/admin";

const schema = z.object({ published: z.boolean() });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return jsonError("Admin only.", 401);
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Missing status.");
  const review = store.reviews.find((item) => item.id === id);
  if (!review) return jsonError("Review not found.", 404);
  review.published = parsed.data.published;
  recalculateProductRating(review.productId);
  return Response.json({ ok: true });
}
