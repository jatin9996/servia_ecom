import { nestFetch } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<{
    user: {
      id: string;
      email: string;
      name: string;
      role: "ADMIN" | "CUSTOMER";
      points: number;
    };
  }>("/auth/me", { auth: true });
  if (!result.ok) return Response.json({ user: null });
  return Response.json({ user: result.data.user });
}
