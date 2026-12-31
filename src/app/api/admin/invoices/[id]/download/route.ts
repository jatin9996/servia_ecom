import { cookies } from "next/headers";
import { apiBaseUrl } from "@/lib/api-config";
import { jsonError } from "@/lib/nest";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const token = (await cookies()).get("seravia_access")?.value;
  if (!token) return jsonError("Sign in required.", 401);
  const response = await fetch(
    `${apiBaseUrl()}/admin/invoices/${encodeURIComponent(id)}/download`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    },
  );
  if (!response.ok) {
    const json = (await response.json().catch(() => null)) as { message?: string } | null;
    return jsonError(json?.message ?? "Could not download the invoice.", response.status);
  }
  const bytes = await response.arrayBuffer();
  return new Response(bytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition":
        response.headers.get("Content-Disposition") ??
        'attachment; filename="invoice.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
