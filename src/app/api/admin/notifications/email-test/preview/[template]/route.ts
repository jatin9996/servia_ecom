import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ template: string }> },
) {
  const { template } = await context.params;
  const result = await nestFetch<unknown>(
    `/admin/notifications/email-test/preview/${encodeURIComponent(template)}`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
