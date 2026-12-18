import { apiBaseUrl } from "@/lib/api-config";

/** Origin for Nest static files (`/uploads/...`). */
export function mediaOrigin() {
  return apiBaseUrl().replace(/\/api\/v1\/?$/, "");
}

export function mediaUrl(path: string | null | undefined) {
  if (!path) return "";
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const origin = mediaOrigin();
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}
