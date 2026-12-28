import { apiBaseUrl } from "@/lib/api-config";
import { getAccessToken, jsonError, nestFetch, tryRefresh } from "@/lib/nest";

export async function PUT(
  request: Request,
  context: { params: Promise<{ assetId: string }> },
) {
  const { assetId } = await context.params;
  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  if (!token) return jsonError("Sign in required.", 401);

  const formData = await request.formData().catch(() => null);
  if (!formData) return jsonError("Invalid upload payload.", 400);

  const backendUrl = `${apiBaseUrl()}/admin/media/products/${encodeURIComponent(assetId)}`;
  let response = await fetch(backendUrl, {
    method: "PUT",
    headers: { Authorization: `Bearer ${token}` },
    body: formData,
    cache: "no-store",
  });
  if (response.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await fetch(backendUrl, {
        method: "PUT",
        headers: { Authorization: `Bearer ${refreshed}` },
        body: formData,
        cache: "no-store",
      });
    }
  }
  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: unknown;
  } | null;
  if (!response.ok || !json?.success) {
    return jsonError(json?.message ?? "Could not replace image.", response.status);
  }
  return Response.json(json.data);
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ assetId: string }> },
) {
  const { assetId } = await context.params;
  const result = await nestFetch<unknown>(
    `/admin/media/products/${encodeURIComponent(assetId)}`,
    { method: "DELETE", auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
