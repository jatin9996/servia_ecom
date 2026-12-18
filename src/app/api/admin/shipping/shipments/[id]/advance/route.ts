import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const result = await nestFetch<{ id: string; status: string }>(
    `/admin/shipping/shipments/${id}/advance`,
    { method: "POST", auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
