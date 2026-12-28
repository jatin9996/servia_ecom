import { jsonError, nestFetch } from "@/lib/nest";

export async function DELETE(request: Request) {
  const body = await request.json().catch(() => null);
  if (!body) return jsonError("Invalid delete request payload.", 400);
  const result = await nestFetch<unknown>("/media", {
    method: "DELETE",
    auth: true,
    body,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
