import { z } from "zod";
import { store } from "@/lib/store";
import { jsonError } from "@/lib/auth";

const schema = z.object({
  orderNumber: z.string().trim().min(4),
  email: z.string().trim().email(),
});

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonError("Enter a valid order number and email address.");
  }

  const orderNumber = parsed.data.orderNumber.toUpperCase();
  const email = parsed.data.email.toLowerCase();

  const order = store.orders.find(
    (item) =>
      item.orderNumber.toUpperCase() === orderNumber &&
      item.email.toLowerCase() === email
  );

  if (!order) {
    return jsonError(
      "We couldn't find an order matching that number and email.",
      404
    );
  }

  return Response.json({ orderNumber: order.orderNumber });
}
