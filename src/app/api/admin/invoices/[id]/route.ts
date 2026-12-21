import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const result = await nestFetch<unknown>(`/admin/invoices/${encodeURIComponent(id)}`, {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
