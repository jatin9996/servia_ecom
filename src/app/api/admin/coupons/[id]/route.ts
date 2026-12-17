import { z } from "zod";
import { store } from "@/lib/store";
import { jsonError } from "@/lib/auth";
import { requireAdmin } from "@/server/admin";

const schema = z.object({ active: z.boolean() });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin())) return jsonError("Admin only.", 401);
  const { id } = await context.params;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Missing status.");
  const coupon = store.coupons.find((item) => item.id === id);
  if (!coupon) return jsonError("Coupon not found.", 404);
  coupon.active = parsed.data.active;
  return Response.json({ ok: true });
}
