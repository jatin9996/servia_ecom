import { nestFetch, jsonError } from "@/lib/nest";
import type { LedgerView } from "@/server/data";

export async function GET(
  _request: Request,
  context: { params: Promise<{ productId: string }> },
) {
  const { productId } = await context.params;
  const result = await nestFetch<LedgerView>(
    `/admin/inventory/${productId}/ledger`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
