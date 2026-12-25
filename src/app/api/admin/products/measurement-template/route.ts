import { apiBaseUrl } from "@/lib/api-config";
import { getAccessToken, jsonError, tryRefresh } from "@/lib/nest";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const format = url.searchParams.get("format") === "csv" ? "csv" : "xlsx";
  const mode = url.searchParams.get("mode") === "blank" ? "blank" : "populated";

  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  if (!token) return jsonError("Sign in required.", 401);

  const backendUrl = `${apiBaseUrl()}/admin/products/measurement-template?format=${format}&mode=${mode}`;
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
    return jsonError(json?.message ?? "Could not download the template.", response.status);
  }
  const bytes = await response.arrayBuffer();
  const contentType =
    response.headers.get("Content-Type") ??
    (format === "csv"
      ? "text/csv; charset=utf-8"
      : "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  const defaultName =
    mode === "blank"
      ? `seravia-warehouse-measurements-blank.${format}`
      : `seravia-warehouse-measurements-template.${format}`;
  return new Response(bytes, {
    headers: {
      "Content-Type": contentType,
      "Content-Disposition":
        response.headers.get("Content-Disposition") ?? `attachment; filename="${defaultName}"`,
    },
  });
}
