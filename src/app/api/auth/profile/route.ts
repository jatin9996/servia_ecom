import { nestFetch, jsonError } from "@/lib/nest";

export async function PATCH(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      phone: string | null;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
  }>("/auth/me", {
    method: "PATCH",
    body: JSON.stringify(body),
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
