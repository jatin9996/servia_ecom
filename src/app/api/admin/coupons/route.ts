import { z } from "zod";
import { newId, store } from "@/lib/store";
import { jsonError } from "@/lib/auth";
import { requireAdmin } from "@/server/admin";

const schema = z.object({
  code: z.string().trim().min(3).max(20),
  type: z.enum(["PERCENT", "FLAT"]),
  value: z.number().int().positive(),
  minOrder: z.number().int().nonnegative(),
});

export async function POST(request: Request) {
  if (!(await requireAdmin())) return jsonError("Admin only.", 401);
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Check the code, type and value.");
  if (parsed.data.type === "PERCENT" && parsed.data.value > 60) return jsonError("Keep percentage codes at 60% or below.");
  const code = parsed.data.code.toUpperCase();
  if (store.coupons.some((item) => item.code === code)) {
    return jsonError("That code already exists.");
  }
  const coupon = {
    id: newId("cpn"),
    code,
    type: parsed.data.type,
    value: parsed.data.value,
    minOrder: parsed.data.minOrder,
    active: true,
    expiresAt: null,
    createdAt: new Date(),
  };
  store.coupons.unshift(coupon);
  return Response.json({ id: coupon.id });
}
