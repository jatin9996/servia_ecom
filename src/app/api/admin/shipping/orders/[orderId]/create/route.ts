import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(
  _request: Request,
  context: { params: Promise<{ orderId: string }> },
) {
  const { orderId } = await context.params;
  const result = await nestFetch<{ id: string; awb: string | null; status: string }>(
    `/admin/shipping/orders/${orderId}/create`,
    { method: "POST", auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
