import { z } from "zod";
import { newId, store } from "@/lib/store";
import { jsonError } from "@/lib/auth";

const schema = z.object({
  email: z.string().trim().email(),
  productName: z.string().trim().min(2),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter a valid email address.");
  }

  store.inquiries.unshift({
    id: newId("inq"),
    name: "Restock request",
    email: parsed.data.email.toLowerCase(),
    phone: null,
    topic: "Restock alert",
    message: `Notify when back in stock: ${parsed.data.productName}`,
    createdAt: new Date(),
  });

  return Response.json({ ok: true });
}
