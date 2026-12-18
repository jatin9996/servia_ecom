import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(
  request: Request,
  context: { params: Promise<{ orderKey: string }> },
) {
  const { orderKey } = await context.params;
  const body = await request.json().catch(() => ({}));
  const result = await nestFetch<{ ok: boolean }>(
    `/account/orders/${encodeURIComponent(orderKey)}/cancel`,
    {
      method: "POST",
      body: JSON.stringify(body ?? {}),
      auth: true,
    },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
