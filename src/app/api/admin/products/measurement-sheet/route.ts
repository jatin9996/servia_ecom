import { apiBaseUrl } from "@/lib/api-config";
import { getAccessToken, jsonError, tryRefresh } from "@/lib/nest";

export async function GET() {
  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  if (!token) return jsonError("Sign in required.", 401);

  const backendUrl = `${apiBaseUrl()}/admin/products/measurement-sheet.pdf`;
  let response = await fetch(backendUrl, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (response.status === 401) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      response = await fetch(backendUrl, {
        headers: { Authorization: `Bearer ${refreshed}` },
        cache: "no-store",
      });
    }
  }
  if (!response.ok) {
    const json = (await response.json().catch(() => null)) as { message?: string } | null;
    return jsonError(
      json?.message ?? "Could not generate the printable measurement sheet.",
      response.status,
    );
  }
  const bytes = await response.arrayBuffer();
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        response.headers.get("Content-Disposition") ??
        'inline; filename="seravia-warehouse-measurement-sheet.pdf"',
    },
  });
}
