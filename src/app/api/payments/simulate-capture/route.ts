import { nestFetch, jsonError } from "@/lib/nest";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<{ ok: boolean; paymentId?: string }>(
    "/payments/simulate-capture",
    {
      method: "POST",
      body: JSON.stringify(body),
    },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
