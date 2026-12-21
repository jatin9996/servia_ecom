import { nestFetch, jsonError, setAuthCookies } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
    accessToken: string;
    refreshToken: string;
  }>("/auth/otp/firebase", {
    method: "POST",
    body: JSON.stringify(body),
  });
  if (!result.ok) return jsonError(result.error, result.status);
  await setAuthCookies(result.data.accessToken, result.data.refreshToken);
  return Response.json({ user: result.data.user });
}
