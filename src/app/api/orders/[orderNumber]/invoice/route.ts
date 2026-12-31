import { cookies } from "next/headers";
import { apiBaseUrl } from "@/lib/api-config";
import { jsonError, nestFetch } from "@/lib/nest";
import type { InvoiceDocument } from "@/server/data";

async function nestPdf(path: string, optionalAuth = true) {
  const headers = new Headers();
  if (optionalAuth) {
    const token = (await cookies()).get("seravia_access")?.value;
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }
  const response = await fetch(`${apiBaseUrl()}${path}`, {
    headers,
    cache: "no-store",
  });
  if (!response.ok) {
    const json = (await response.json().catch(() => null)) as { message?: string } | null;
    return jsonError(json?.message ?? "Could not download the invoice.", response.status);
  }
  const bytes = await response.arrayBuffer();
  const disposition = response.headers.get("Content-Disposition") ?? 'attachment; filename="invoice.pdf"';
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": disposition,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}

export async function GET(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  const url = new URL(request.url);
  const email = url.searchParams.get("email");
  const token = url.searchParams.get("token");
  const params = new URLSearchParams();
  if (token) params.set("token", token);
  else if (email) params.set("email", email);
  const qs = params.size ? `?${params}` : "";
  if (url.searchParams.get("format") === "json") {
    const result = await nestFetch<InvoiceDocument>(
      `/orders/${encodeURIComponent(orderNumber)}/invoice${qs}`,
      { optionalAuth: true },
    );
    if (!result.ok) return jsonError(result.error, result.status);
    return Response.json(result.data);
  }
  return nestPdf(
    `/orders/${encodeURIComponent(orderNumber)}/invoice/download${qs}`,
  );
}
