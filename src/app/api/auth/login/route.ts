import { nestFetch, jsonError, setAuthCookies } from "@/lib/nest";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as {
    email?: unknown;
    password?: unknown;
  } | null;
  if (
    !body ||
    typeof body.email !== "string" ||
    !body.email.trim() ||
    typeof body.password !== "string" ||
    !body.password
  ) {
    return jsonError("Email and password are required.", 400);
  }
  try {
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
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: body.email.trim(),
        password: body.password,
      }),
    });
    if (!result.ok) return jsonError(result.error, result.status);
    await setAuthCookies(result.data.accessToken, result.data.refreshToken);
    return Response.json({ user: result.data.user });
  } catch {
    return jsonError("Could not complete sign in. Please try again.", 503);
  }
}
