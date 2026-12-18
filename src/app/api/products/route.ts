import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q") ?? "";
  const result = await nestFetch<{ products: unknown[] }>(
    `/products/search?q=${encodeURIComponent(q)}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
