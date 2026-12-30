import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const result = await nestFetch<unknown>(`/admin/notifications${url.search}`, {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
