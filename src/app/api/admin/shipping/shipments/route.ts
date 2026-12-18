import { nestFetch, jsonError } from "@/lib/nest";
import type { ShipmentRow } from "@/server/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = url.searchParams.get("page") ?? "1";
  const limit = url.searchParams.get("limit") ?? "50";
  const result = await nestFetch<ShipmentRow[]>(
    `/admin/shipping/shipments?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
