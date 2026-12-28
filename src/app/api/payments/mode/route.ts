import { nestFetch, jsonError } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<{
    mode: string;
    requestedMode: string;
    razorpay: boolean;
    keyKind: string;
  }>("/payments/mode");
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
