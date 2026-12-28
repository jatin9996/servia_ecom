import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(request: Request) {
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const result = await nestFetch<{
    enabled: boolean;
    outcome: string;
    paymentOptionsUnchanged: boolean;
  }>("/checkout/rto-assessment", {
    method: "POST",
    optionalAuth: true,
    body: JSON.stringify({
      ...(body ?? {}),
      userAgent: request.headers.get("user-agent") ?? "",
    }),
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
