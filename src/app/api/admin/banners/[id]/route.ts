import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const result = await nestFetch(`/admin/banners/${encodeURIComponent(id)}`, {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const result = await nestFetch(`/admin/banners/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(body),
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const result = await nestFetch(`/admin/banners/${encodeURIComponent(id)}`, {
    method: "DELETE",
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
