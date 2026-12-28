import { nestFetch, jsonError } from "@/lib/nest";

export async function GET() {
  const result = await nestFetch<{
    mode: "simulated" | "test" | "firebase";
    provider: "firebase" | "simulated";
    firebase: {
      apiKey: string;
      authDomain: string;
      projectId: string;
      appId: string;
      emulatorHost: string | null;
    } | null;
  }>("/auth/phone-config");
  if (!result.ok) return jsonError(result.error, result.status);
  return Response.json(result.data);
}
