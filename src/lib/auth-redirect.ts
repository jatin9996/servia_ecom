const AUTH_ROUTES = new Set([
  "/login",
  "/register",
  "/forgot-password",
  "/reset-password",
]);

function isAdminPath(pathname: string): boolean {
  return (
    pathname === "/admin" ||
    pathname.startsWith("/admin/") ||
    pathname.startsWith("/admin?") ||
    pathname.startsWith("/admin#")
  );
}

/**
 * Validates and normalizes a post-authentication `next` redirect target.
 * Accepts only same-origin relative paths and prevents customers from being
 * redirected into admin routes.
 */
export function sanitizeNextPath(raw?: string | null, role?: string): string {
  const fallback = role === "ADMIN" ? "/admin" : "/account";
  if (!raw || typeof raw !== "string") return fallback;

  const trimmed = raw.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return fallback;
  if (trimmed.includes("\\") || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    return fallback;
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed, "https://seravia.local");
  } catch {
    return fallback;
  }

  if (parsed.origin !== "https://seravia.local") return fallback;

  const normalized = `${parsed.pathname}${parsed.search}${parsed.hash}`;
  if (parsed.pathname.startsWith("//") || parsed.pathname.includes("\\")) {
    return fallback;
  }
  if (/^\/%2f/i.test(parsed.pathname) || /^\/%5c/i.test(parsed.pathname)) {
    return fallback;
  }
  if (AUTH_ROUTES.has(parsed.pathname.toLowerCase())) {
    return fallback;
  }

  if (role === "ADMIN") {
    if (parsed.pathname === "/account") return "/admin";
    return normalized;
  }

  // Non-admin users must never be redirected into admin pages.
  if (isAdminPath(parsed.pathname)) {
    return "/account";
  }

  return normalized;
}
