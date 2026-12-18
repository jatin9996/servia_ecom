import {
  clearAuthCookies,
  getAccessToken,
  nestFetch,
  setAuthCookies,
} from "@/lib/nest";

export type SessionUser = {
  sub: string;
  email: string;
  name: string;
  role: "ADMIN" | "CUSTOMER";
  points?: number;
};

export async function readSession(): Promise<SessionUser | null> {
  const token = await getAccessToken();
  if (!token) return null;
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
  }>("/auth/me", { auth: true });
  if (!result.ok) return null;
  return {
    sub: result.data.user.id,
    email: result.data.user.email,
    name: result.data.user.name,
    role: result.data.user.role,
    points: result.data.user.points,
  };
}

export async function setSessionFromTokens(
  accessToken: string,
  refreshToken: string,
) {
  await setAuthCookies(accessToken, refreshToken);
}

export async function clearSessionCookie() {
  const refresh = await (await import("@/lib/nest")).getRefreshToken();
  if (refresh) {
    await nestFetch("/auth/logout", {
      method: "POST",
      body: JSON.stringify({ refreshToken: refresh }),
    }).catch(() => null);
  }
  await clearAuthCookies();
}

export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

/** @deprecated kept for compatibility — prefer Nest tokens */
export async function signSession(_user: SessionUser) {
  return "";
}

export async function setSessionCookie(_token: string) {
  // no-op: Nest tokens are set via setSessionFromTokens
}
