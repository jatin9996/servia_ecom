import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(
  request: Request,
  context: { params: Promise<{ productId: string }> },
) {
  const { productId } = await context.params;
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{ productId: string; stock: number }>(
    `/admin/inventory/${productId}/adjust`,
    {
      method: "POST",
      body: JSON.stringify(body),
      auth: true,
    },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
