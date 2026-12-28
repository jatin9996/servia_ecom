import type { Product } from "@/lib/types";
import type { CardProduct } from "@/components/product/card";

function isPublicPhoto(img: { url?: string; isPublic?: boolean; resourceType?: string | null }) {
  const url = img.url?.trim() || "";
  if (!url || img.isPublic === false) return false;
  const isVid =
    (img.resourceType || "").toLowerCase() === "video" ||
    /\.(mp4|webm)(\?|$)/i.test(url);
  return !isVid;
}

export function toCard(product: Product): CardProduct {
  const topActive = product.ingredients?.[0];
  const publicPhotos = [...(product.images ?? [])]
    .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
    .filter(isPublicPhoto);
  const primaryImageUrl = product.imageUrl || publicPhotos[0]?.url || null;
  const secondaryImageUrl =
    publicPhotos.find((img) => img.url !== primaryImageUrl)?.url ?? null;
  const activeVariants = (product.variants ?? []).filter((v) => v.active);
  const effectiveStock =
    activeVariants.length > 0
      ? activeVariants.reduce((sum, v) => sum + Math.max(0, v.stock), 0)
      : product.stock;
  return {
    productId: product.id,
    slug: product.slug,
    name: product.name,
    concernLine: product.concernLine,
    price: product.price ?? 0,
    mrp: product.mrp ?? 0,
    accent: product.accent,
    mark: product.mark,
    size: product.size,
    stock: effectiveStock,
    hasVariants: activeVariants.length > 0,
    badge: product.badge,
    ratingAvg: product.ratingAvg,
    ratingCount: product.ratingCount,
    category: product.category,
    whenToUse: product.whenToUse,
    imageUrl: primaryImageUrl,
    secondaryImageUrl,
    activeLabel: topActive
      ? `${topActive.concentration} ${topActive.name}`.toUpperCase()
      : product.mark,
  };
}
