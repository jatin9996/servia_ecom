const LOGO_PATH = "/brand/seravia-logo.png";

function isUnsafeFilesystemPath(value: string) {
  return (
    value.includes("..") ||
    value.includes("\\") ||
    /^[a-zA-Z]:/.test(value) ||
    value.startsWith("file://")
  );
}

/**
 * Resolves a product image path into an absolute public URL for OpenGraph,
 * Twitter Card, and Product JSON-LD metadata.
 *
 * - Relative `/uploads/...` paths resolve against the backend media origin.
 * - Other relative storefront paths (e.g. `/brand/seravia-logo.png`) resolve against `siteUrl`.
 * - Missing or unsafe paths fall back to `${siteUrl}/brand/seravia-logo.png`.
 */
export function resolveSeoImageUrl(
  rawPath: string | null | undefined,
  siteUrl: string,
  backendMediaOrigin: string,
): string {
  const cleanSite = siteUrl.replace(/\/+$/, "");
  const cleanMedia = backendMediaOrigin.replace(/\/+$/, "");
  const fallback = `${cleanSite}${LOGO_PATH}`;

  if (!rawPath) return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed || isUnsafeFilesystemPath(trimmed)) return fallback;

  if (trimmed.startsWith("https://") || trimmed.startsWith("http://")) {
    return trimmed;
  }

  const normalizedPath = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  if (normalizedPath.startsWith("/uploads/")) {
    return `${cleanMedia}${normalizedPath}`;
  }
  return `${cleanSite}${normalizedPath}`;
}
