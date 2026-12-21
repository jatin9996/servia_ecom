import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      phone: string | null;
      phoneVerified: boolean;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
  }>("/auth/phone/verify", {
    method: "POST",
    body: JSON.stringify(body),
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
