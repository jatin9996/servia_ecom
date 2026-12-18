import { nestFetch, jsonError } from "@/lib/nest";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{ id: string; status: string }>(
    `/admin/returns/${id}`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
      auth: true,
    },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
