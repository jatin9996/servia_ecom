import { nestFetch, jsonError, setAuthCookies } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{
    created: boolean;
    user?: {
      id: string;
      email: string;
      name: string;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
    accessToken?: string;
    refreshToken?: string;
  }>("/auth/register", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!result.ok) return jsonError(result.error, result.status);
  if (result.data.created && result.data.accessToken && result.data.refreshToken) {
    await setAuthCookies(result.data.accessToken, result.data.refreshToken);
  }
  return Response.json({
    created: result.data.created,
    user: result.data.user ?? null,
  });
}
