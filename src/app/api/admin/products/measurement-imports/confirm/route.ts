import { apiBaseUrl } from "@/lib/api-config";
import { getAccessToken, jsonError, tryRefresh } from "@/lib/nest";

export async function POST(request: Request) {
  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  if (!token) return jsonError("Sign in required.", 401);

  const formData = await request.formData().catch(() => null);
  if (!formData) return jsonError("Invalid upload request.", 400);

  const backendUrl = `${apiBaseUrl()}/admin/products/measurement-imports/confirm`;
  let response = await fetch(backendUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    cache: "no-store",
  });
  if (response.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await fetch(backendUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${refreshed}` },
        body: formData,
        cache: "no-store",
      });
    }
  }
  const json = (await response.json().catch(() => null)) as Record<string, unknown> | null;
  if (!response.ok || !json?.success) {
    return Response.json(
      {
        error: typeof json?.message === "string" ? json.message : "Could not confirm import.",
        details: json ?? undefined,
      },
      { status: response.status || 400 },
    );
  }
  return Response.json(json.data);
}
