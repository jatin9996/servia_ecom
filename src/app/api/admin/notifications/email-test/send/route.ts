import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const result = await nestFetch<unknown>("/admin/notifications/email-test/send", {
    method: "POST",
    auth: true,
    body,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
