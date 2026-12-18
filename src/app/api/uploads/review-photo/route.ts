import { getAccessToken, tryRefresh, jsonError } from "@/lib/nest";
import { apiBaseUrl } from "@/lib/api-config";

async function authHeader() {
  let token = await getAccessToken();
  if (!token) token = await tryRefresh();
  return token;
}

export async function POST(request: Request) {
  const token = await authHeader();
  if (!token) return jsonError("Sign in required.", 401);

  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    return jsonError("A photo file is required.");
  }

  const upstream = new FormData();
  upstream.append("file", file, file.name);

  const response = await fetch(`${apiBaseUrl()}/uploads/review-photo`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}` },
    body: upstream,
    cache: "no-store",
  });

  const json = (await response.json().catch(() => null)) as {
    success?: boolean;
    message?: string;
    data?: { url: string };
  } | null;

  if (!response.ok || !json?.success || !json.data?.url) {
    return jsonError(json?.message || "Could not upload that photo.", response.status || 400);
  }

  return Response.json(json.data);
}
