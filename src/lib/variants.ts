export type ProductVariantLike = {
  id: string;
  name: string;
  sku?: string | null;
  size?: string | null;
  price?: number | null;
  mrp?: number | null;
  stock: number;
  active: boolean;
};

export function bagLineKey(item: { productId: string; variantId?: string | null }): string {
  return item.variantId ? `${item.productId}::${item.variantId}` : item.productId;
}

export function resolveActiveVariants<T extends Pick<ProductVariantLike, "active">>(
  variants?: T[] | null,
): T[] {
  return (variants ?? []).filter((variant) => variant.active);
}

export function pickDefaultVariant<T extends Pick<ProductVariantLike, "stock">>(
  variants: T[],
): T | null {
  if (!variants.length) return null;
  return variants.find((variant) => variant.stock > 0) ?? variants[0];
}

export function resolveVariantPricing(
  base: { price: number; mrp: number; size: string; stock: number },
  selected: ProductVariantLike | null,
) {
  if (!selected) {
    const savings = Math.max(0, base.mrp - base.price);
    const discountPct = base.mrp > base.price ? Math.round((savings / base.mrp) * 100) : 0;
    return { ...base, savings, discountPct, label: base.size };
  }
  const price =
    typeof selected.price === "number" && selected.price > 0 ? selected.price : base.price;
  const mrp =
    typeof selected.mrp === "number" && selected.mrp > 0
      ? selected.mrp
      : base.mrp >= price
        ? base.mrp
        : price;
  const savings = Math.max(0, mrp - price);
  const discountPct = mrp > price ? Math.round((savings / mrp) * 100) : 0;
  const size = selected.size?.trim() || selected.name.trim() || base.size;
  return {
    price,
    mrp,
    stock: selected.stock,
    size,
    savings,
    discountPct,
    label: selected.name.trim() || size,
  };
}
