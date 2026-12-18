import type { Product } from "@/lib/types";
import type { CardProduct } from "@/components/product/card";

export function toCard(product: Product): CardProduct {
  const topActive = product.ingredients?.[0];
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    concernLine: product.concernLine,
    price: product.price,
    mrp: product.mrp,
    accent: product.accent,
    mark: product.mark,
    size: product.size,
    stock: product.stock,
    badge: product.badge,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    category: product.category,
    whenToUse: product.whenToUse,
    activeLabel: topActive
      ? `${topActive.concentration} ${topActive.name}`.toUpperCase()
      : product.mark,
  };
}
