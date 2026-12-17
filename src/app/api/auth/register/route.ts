import bcrypt from "bcryptjs";
import { z } from "zod";
import { newId, store } from "@/lib/store";
import { jsonError, setSessionCookie, signSession } from "@/lib/auth";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().email(),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return jsonError("Name, email and a password of at least 8 characters are required.");
  const email = parsed.data.email.toLowerCase();
  const existing = store.users.find((item) => item.email === email);
  if (existing) return jsonError("An account with that email already exists.");
  const user = {
    id: newId("usr"),
    name: parsed.data.name,
    email,
    passwordHash: await bcrypt.hash(parsed.data.password, 10),
    phone: null,
    role: "CUSTOMER" as const,
    points: 0,
    addresses: [],
    createdAt: new Date(),
  };
  store.users.push(user);
  const token = await signSession({ sub: user.id, email: user.email, name: user.name, role: user.role });
  await setSessionCookie(token);
  return Response.json({ user: { id: user.id, email: user.email, name: user.name, role: user.role, points: user.points } });
}
