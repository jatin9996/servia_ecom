import { nestFetch, jsonError } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<unknown>("/admin/notifications/email-test/templates", {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
