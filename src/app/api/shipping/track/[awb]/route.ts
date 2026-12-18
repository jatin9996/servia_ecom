import { nestFetch, jsonError } from "@/lib/nest";
import type { TrackingView } from "@/server/data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ awb: string }> },
) {
  const { awb } = await context.params;
  const result = await nestFetch<TrackingView>(
    `/shipping/track/${encodeURIComponent(awb)}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
