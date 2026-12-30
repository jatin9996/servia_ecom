import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const body = await request.json().catch(() => ({}));
  const result = await nestFetch<unknown>(
    `/admin/notifications/${encodeURIComponent(id)}/resend`,
    { method: "POST", auth: true, body },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
