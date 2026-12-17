import { store } from "@/lib/store";
import { readSession } from "@/lib/auth";

export async function GET() {
  const session = await readSession();
  if (!session) return Response.json({ user: null });
  const user = store.users.find((item) => item.id === session.sub);
  if (!user) return Response.json({ user: null });
  return Response.json({
    user: { id: user.id, email: user.email, name: user.name, role: user.role, points: user.points },
  });
}
