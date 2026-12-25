import { jsonError, nestFetch } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ batchId: string }> },
) {
  const { batchId } = await context.params;
  const result = await nestFetch<unknown>(
    `/admin/products/measurement-imports/${encodeURIComponent(batchId)}`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
