import { jsonError, nestFetch } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return jsonError("Invalid bulk-delete payload.", 400);
  const result = await nestFetch<unknown>("/media/bulk-delete", {
    method: "POST",
    auth: true,
    body,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
