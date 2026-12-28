import { nestFetch, jsonError } from "@/lib/nest";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const body = await request.json().catch(() => null);
  const result = await nestFetch(
    `/admin/pages/${encodeURIComponent(slug)}/draft`,
    {
      method: "PATCH",
      body: JSON.stringify(body),
      auth: true,
    },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
