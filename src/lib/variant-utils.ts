export type ProductVariantLite = {
  id: string;
  name: string;
  sku?: string | null;
  size?: string | null;
  quantity?: number | null;
  measurementUnit?: string | null;
  price?: number | null;
  mrp?: number | null;
  stock: number;
  active: boolean;
};

export function cartLineKey(item: { productId: string; variantId?: string | null }): string {
  const v = item.variantId?.trim();
  return v ? `${item.productId}::${v}` : item.productId;
}

export function activeProductVariants(
  variants?: ProductVariantLite[] | null,
): ProductVariantLite[] {
  if (!Array.isArray(variants)) return [];
  return variants.filter((v) => v && v.active !== false && Boolean(v.id));
}

export function defaultVariantFor(
  variants: ProductVariantLite[],
): ProductVariantLite | null {
  if (!variants.length) return null;
  return variants.find((v) => v.stock > 0) ?? variants[0];
}

export function resolveVariantDisplay(
  base: { price: number; mrp: number; size: string; stock: number; sku?: string | null },
  variant: ProductVariantLite | null,
) {
  if (!variant) {
    const savings = Math.max(0, base.mrp - base.price);
    const discountPct = base.mrp > base.price ? Math.round((savings / base.mrp) * 100) : 0;
    return {
      variantId: undefined as string | undefined,
      variantName: undefined as string | undefined,
      price: base.price,
      mrp: base.mrp,
      savings,
      discountPct,
      size: base.size,
      stock: base.stock,
      sku: base.sku ?? null,
    };
  }
  const price = typeof variant.price === "number" && variant.price > 0 ? variant.price : base.price;
  const mrp =
    typeof variant.mrp === "number" && variant.mrp > 0
      ? variant.mrp
      : variant.price && variant.price > base.mrp
        ? variant.price
        : base.mrp;
  const savings = Math.max(0, mrp - price);
  const discountPct = mrp > price ? Math.round((savings / mrp) * 100) : 0;
  const size =
    variant.size?.trim() ||
    (variant.quantity && variant.measurementUnit
      ? `${variant.quantity} ${variant.measurementUnit}`
      : "") ||
    variant.name;
  return {
    variantId: variant.id,
    variantName: variant.name,
    price,
    mrp,
    savings,
    discountPct,
    size,
    stock: variant.stock,
    sku: variant.sku ?? base.sku ?? null,
  };
}
