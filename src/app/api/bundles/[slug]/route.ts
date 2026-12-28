import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const result = await nestFetch(`/bundles/${encodeURIComponent(slug)}`);
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
