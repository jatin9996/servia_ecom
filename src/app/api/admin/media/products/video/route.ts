import { apiBaseUrl } from "@/lib/api-config";
import { getAccessToken, jsonError, tryRefresh } from "@/lib/nest";

export async function POST(request: Request) {
  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  if (!token) return jsonError("Sign in required.", 401);

  const formData = await request.formData().catch(() => null);
  if (!formData) return jsonError("Invalid upload payload.", 400);

  const backendUrl = `${apiBaseUrl()}/admin/media/products/video`;
  let response = await fetch(backendUrl, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    cache: "no-store",
  }).catch(() => null);
  if (response?.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await fetch(backendUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${refreshed}` },
        body: formData,
        cache: "no-store",
      }).catch(() => null);
    }
  }
  if (!response) return jsonError("Upload service unreachable.", 503);
  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: unknown;
  } | null;
  if (!response.ok || !json?.success) {
    return jsonError(json?.message ?? "Could not upload video.", response.status);
  }
  return Response.json({ ...(json.data as Record<string, unknown>), message: json.message });
}
