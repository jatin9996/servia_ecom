import { nestFetch } from "@/lib/nest";

async function proxy(
  request: Request,
  context: { params: Promise<{ path: string[] }> },
) {
  const { path } = await context.params;
  const url = new URL(request.url);
  const target = `/admin/shipping/${path.join("/")}${url.search}`;
  const body =
    request.method === "GET" || request.method === "HEAD"
      ? undefined
      : await request.text();
  const result = await nestFetch<unknown>(target, {
    method: request.method,
    auth: true,
    body: body || undefined,
  });
  if (!result.ok) {
    return Response.json(
      { error: result.error, ...(result.details ?? {}) },
      { status: result.status },
    );
  }
  return Response.json(result.data);
}

export const GET = proxy;
export const POST = proxy;
export const PATCH = proxy;
