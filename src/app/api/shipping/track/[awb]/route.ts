import { nestFetch, jsonError } from "@/lib/nest";
import type { TrackingView } from "@/server/data";

export async function GET(
  request: Request,
  context: { params: Promise<{ awb: string }> },
) {
  const { awb } = await context.params;
  const url = new URL(request.url);
  const params = new URLSearchParams();
  const orderNumber = url.searchParams.get("orderNumber") ?? "";
  if (!orderNumber) {
    return jsonError("Open tracking from your order after verifying access.", 403);
  }
  params.set("orderNumber", orderNumber);
  const email = url.searchParams.get("email");
  const token = url.searchParams.get("token");
  if (email) params.set("email", email);
  if (token) params.set("token", token);
  const result = await nestFetch<TrackingView>(
    `/shipping/track/${encodeURIComponent(awb)}?${params}`,
    { optionalAuth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
