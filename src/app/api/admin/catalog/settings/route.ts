import { nestFetch, jsonError } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<Record<string, number>>("/admin/catalog/settings", {
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<Record<string, number>>("/admin/catalog/settings", {
    method: "PATCH",
    body: JSON.stringify(body),
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
