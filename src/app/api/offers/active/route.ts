import { nestFetch, jsonError } from "@/lib/nest";
import type { Offer } from "@/lib/types";

export async function GET() {
  const result = await nestFetch<Offer[]>("/offers/active");
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({ offers: result.data });
}
