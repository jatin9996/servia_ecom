import { nestFetch, jsonError } from "@/lib/nest";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const page = url.searchParams.get("page") ?? "1";
  const limit = url.searchParams.get("limit") ?? "50";
  const result = await nestFetch<
    {
      id: string;
      channel: string;
      template: string;
      to: string;
      subject: string | null;
      body: string;
      status: string;
      createdAt: string;
    }[]
  >(
    `/admin/notifications?page=${encodeURIComponent(page)}&limit=${encodeURIComponent(limit)}`,
    { auth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
