import { nestFetch, jsonError } from "@/lib/nest";
import type { Address } from "@/lib/types";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const result = await nestFetch<Address>(`/account/addresses/${id}/default`, {
    method: "POST",
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
