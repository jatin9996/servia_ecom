import { jsonError, nestFetch } from "@/lib/nest";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = url.searchParams.get("page") || "1";
  const limit = url.searchParams.get("limit") || "20";
  const params = new URLSearchParams({ page, limit });
  const result = await nestFetch<unknown>(
    `/admin/products/measurement-imports?${params}`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({ batches: result.data, meta: result.meta });
}
