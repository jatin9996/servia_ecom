import { nestFetch, jsonError } from "@/lib/nest";
import type { Address } from "@/lib/types";

export async function GET() {
  const result = await nestFetch<Address[]>("/account/addresses", { auth: true });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const result = await nestFetch<Address>("/account/addresses", {
    method: "POST",
    body: JSON.stringify(body),
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
