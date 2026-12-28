import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const incoming = new URL(request.url).searchParams;
  const params = new URLSearchParams();
  for (const key of ["page", "limit", "rating", "verified", "sort"]) {
    const val = incoming.get(key);
    if (val !== null && val !== "") params.set(key, val);
  }
  const qs = params.toString();
  const result = await nestFetch<unknown[]>(
    `/products/${encodeURIComponent(slug)}/reviews${qs ? `?${qs}` : ""}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json({
    reviews: result.data,
    meta: result.meta ?? {},
  });
}
