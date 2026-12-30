import { nestFetch, jsonError } from "@/lib/nest";

export async function POST() {
  const result = await nestFetch<unknown>("/admin/notifications/process-due", {
    method: "POST",
    auth: true,
  });
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
