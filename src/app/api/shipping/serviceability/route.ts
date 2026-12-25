import { nestFetch, jsonError } from "@/lib/nest";
import type { Serviceability } from "@/server/data";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const params = new URLSearchParams();
  params.set("pincode", url.searchParams.get("pincode") ?? "");
  for (const key of ["weightKg", "declaredValue", "cod", "items"] as const) {
    const value = url.searchParams.get(key);
    if (value) params.set(key, value);
  }
  const result = await nestFetch<Serviceability>(
    `/shipping/serviceability?${params}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
