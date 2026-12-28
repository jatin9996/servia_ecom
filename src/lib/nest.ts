import { cookies } from "next/headers";
import { apiBaseUrl } from "@/lib/api-config";

export type NestEnvelope<T> = {
  success: boolean;
  message: string;
  data: T;
  meta?: Record<string, unknown>;
  statusCode?: number;
  errors?: unknown[];
};

const ACCESS = "seravia_access";
const REFRESH = "seravia_refresh";

export async function getAccessToken() {
  return (await cookies()).get(ACCESS)?.value ?? null;
}

export async function getRefreshToken() {
  return (await cookies()).get(REFRESH)?.value ?? null;
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const jar = await cookies();
  const secure = process.env.NODE_ENV === "production";
  jar.set(ACCESS, accessToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 15,
    secure,
  });
  jar.set(REFRESH, refreshToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
    secure,
  });
}

export async function clearAuthCookies() {
  const jar = await cookies();
  jar.set(ACCESS, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
  jar.set(REFRESH, "", { httpOnly: true, sameSite: "lax", path: "/", maxAge: 0 });
}

export async function tryRefresh(): Promise<string | null> {
  const refreshToken = await getRefreshToken();
  if (!refreshToken) return null;
  try {
    const response = await fetch(`${apiBaseUrl()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    });
    if (!response.ok) {
      try {
        await clearAuthCookies();
      } catch {
        // RSC cannot mutate cookies — ignore
      }
      return null;
    }
    const json = (await response.json()) as NestEnvelope<{
      accessToken: string;
      refreshToken: string;
    }>;
    try {
      await setAuthCookies(json.data.accessToken, json.data.refreshToken);
    } catch {
      // Still return the new access token for this request even if cookies
      // cannot be written from a Server Component.
    }
    return json.data.accessToken;
  } catch {
    return null;
  }
}

export async function nestFetch<T>(
  path: string,
  init: RequestInit & { auth?: boolean; optionalAuth?: boolean } = {},
): Promise<
  | { ok: true; status: number; data: T; meta?: Record<string, unknown> }
  | { ok: false; status: number; error: string; details?: Record<string, unknown> }
> {
  const { auth, optionalAuth, headers: initHeaders, ...rest } = init;
  const headers = new Headers(initHeaders);
  if (
    rest.body &&
    typeof rest.body === "object" &&
    !(rest.body instanceof FormData) &&
    !(rest.body instanceof Blob) &&
    !(rest.body instanceof ArrayBuffer) &&
    !ArrayBuffer.isView(rest.body)
  ) {
    rest.body = JSON.stringify(rest.body);
  }
  if (!headers.has("Content-Type") && rest.body && !(rest.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }

  let token = auth || optionalAuth ? await getAccessToken() : null;
  if (auth && !token) {
    token = await tryRefresh();
    if (!token) return { ok: false, status: 401, error: "Sign in required." };
  }
  if (token) headers.set("Authorization", `Bearer ${token}`);

  const url = path.startsWith("http") ? path : `${apiBaseUrl()}${path.startsWith("/") ? path : `/${path}`}`;
  let response: Response;
  try {
    response = await fetch(url, { ...rest, headers, cache: "no-store" });
  } catch {
    return {
      ok: false,
      status: 503,
      error: "Service is temporarily unavailable. Please try again in a moment.",
    };
  }

  if (response.status === 401 && (auth || optionalAuth)) {
    const refreshed = await tryRefresh();
    if (refreshed) {
      headers.set("Authorization", `Bearer ${refreshed}`);
      try {
        response = await fetch(url, { ...rest, headers, cache: "no-store" });
      } catch {
        return {
          ok: false,
          status: 503,
          error: "Service is temporarily unavailable. Please try again in a moment.",
        };
      }
    }
  }

  const json = (await response.json().catch(() => null)) as NestEnvelope<T> | null;
  if (!response.ok || !json?.success) {
    const raw = (json ?? {}) as Record<string, unknown>;
    return {
      ok: false,
      status: response.status || 400,
      error: json?.message || "Request failed.",
      details: {
        applicationStatus: raw.applicationStatus ?? raw.statusCode ?? response.status,
        upstreamStatus: raw.upstreamStatus ?? null,
        failureKind: raw.failureKind ?? null,
        providerMessage: raw.providerMessage ?? null,
        providerCode: raw.providerCode ?? null,
        durationMs: raw.durationMs ?? null,
        requestedAt: raw.requestedAt ?? null,
      },
    };
  }
  return { ok: true, status: response.status, data: json.data, meta: json.meta };
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function asDates<T extends { createdAt?: string | Date; updatedAt?: string | Date }>(
  row: T,
): T & { createdAt: Date; updatedAt?: Date } {
  return {
    ...row,
    createdAt: row.createdAt ? new Date(row.createdAt) : new Date(),
    ...(row.updatedAt ? { updatedAt: new Date(row.updatedAt) } : {}),
  };
}
