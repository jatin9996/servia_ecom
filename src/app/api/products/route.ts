import { store } from "@/lib/store";
import { toCard } from "@/lib/dto";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") ?? "").trim().toLowerCase();
  const active = store.products
    .filter((product) => product.active)
    .sort((a, b) => a.featured - b.featured);

  const matches = q
    ? active.filter(
        (product) =>
          product.name.toLowerCase().includes(q) ||
          product.concernLine.toLowerCase().includes(q) ||
          product.category.toLowerCase().includes(q) ||
          product.ingredients.some((ing) => ing.name.toLowerCase().includes(q))
      )
    : active.slice(0, 6);

  return Response.json({
    products: matches.slice(0, 6).map(toCard),
  });
}
