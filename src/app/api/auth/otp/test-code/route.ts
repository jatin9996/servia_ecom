import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(request: Request) {
  const phone = new URL(request.url).searchParams.get("phone") ?? "";
  const result = await nestFetch<{ code: string | null }>(
    `/auth/otp/test-code?phone=${encodeURIComponent(phone)}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
