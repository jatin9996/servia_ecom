import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{
    orderNumber: string;
    mode: string;
    key: string;
    amount: number;
    currency: string;
    razorpayOrderId: string | null;
    total: number;
    accessToken?: string;
  }>("/checkout", {
    method: "POST",
    body: JSON.stringify(body),
    optionalAuth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
