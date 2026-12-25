import { nestFetch, jsonError } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<unknown>("/admin/products/shipping-data", {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
