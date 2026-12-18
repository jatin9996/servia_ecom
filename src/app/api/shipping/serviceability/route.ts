import { nestFetch, jsonError } from "@/lib/nest";
import type { Serviceability } from "@/server/data";

export async function GET(request: Request) {
  const pincode = new URL(request.url).searchParams.get("pincode") ?? "";
  const result = await nestFetch<Serviceability>(
    `/shipping/serviceability?pincode=${encodeURIComponent(pincode)}`,
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
