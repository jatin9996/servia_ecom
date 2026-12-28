export const PERMITTED_GST_PERCENTS = [0, 5, 12, 18, 28] as const;

export function isValidHsn(hsn?: string | null) {
  return /^\d{4}(\d{2}){0,2}$/.test((hsn || "").trim());
}

export function isPermittedGst(gstPercent?: number | null) {
  return PERMITTED_GST_PERCENTS.includes(
    Number(gstPercent) as (typeof PERMITTED_GST_PERCENTS)[number],
  );
}

export function measurementsComplete(input: {
  weightGrams?: number | null;
  lengthCm?: number | null;
  breadthCm?: number | null;
  heightCm?: number | null;
}) {
  return (
    (input.weightGrams ?? 0) > 0 &&
    (input.lengthCm ?? 0) > 0 &&
    (input.breadthCm ?? 0) > 0 &&
    (input.heightCm ?? 0) > 0
  );
}

export type ProductFormValidationInput = {
  name: string;
  slug: string;
  sku: string;
  hsn: string;
  price: number;
  mrp: number;
  stock: number;
  gstPercent: number;
  weightGrams: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  physical: boolean;
  active: boolean;
  images: Array<{
    url: string;
    alt?: string | null;
    sort: number;
    storageProvider?: "local" | "cloudinary";
    publicId?: string | null;
    resourceType?: string | null;
    format?: string | null;
    width?: number | null;
    height?: number | null;
    bytes?: number | null;
    version?: number | null;
    sha256?: string | null;
    isPublic?: boolean;
    isPrimary?: boolean;
    duration?: number | null;
    posterUrl?: string | null;
  }>;
  concerns: string[];
  skinTypes: string[];
  ingredients: Array<{ name: string; concentration: string; benefit: string }>;
};

export function validateProductForm(
  values: ProductFormValidationInput,
  mode: "draft" | "publish" = values.active ? "publish" : "draft",
): Record<string, string> {
  const errors: Record<string, string> = {};

  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = "Enter a product name (at least 2 characters).";
  }
  if (!/^[a-z0-9-]+$/.test(values.slug.trim()) || values.slug.trim().length < 2) {
    errors.slug = "Use lowercase letters, numbers, and hyphens only.";
  }
  if (mode === "publish" && (!values.sku.trim() || values.sku.trim().length < 3)) {
    errors.sku = "Enter a SKU (at least 3 characters).";
  }

  if (mode === "publish" && (!Number.isInteger(values.price) || values.price < 1)) {
    errors.price = "Selling price must be a positive whole number in INR.";
  }
  if (mode === "publish" && (!Number.isInteger(values.mrp) || values.mrp < 1)) {
    errors.mrp = "MRP must be a positive whole number in INR.";
  }
  if (
    Number.isInteger(values.price) &&
    Number.isInteger(values.mrp) &&
    values.price >= 1 &&
    values.mrp >= 1 &&
    values.price > values.mrp
  ) {
    errors.price = "Selling price cannot exceed MRP.";
  }

  if (mode === "publish" && (values.gstPercent < 0 || !isPermittedGst(values.gstPercent))) {
    errors.gstPercent = "Select a supported GST rate (0%, 5%, 12%, 18%, or 28%).";
  }

  if (!Number.isInteger(values.stock) || values.stock < 0) {
    errors.stock = "Stock must be a non-negative whole number.";
  }

  const seenUrls = new Set<string>();
  for (const img of values.images) {
    const url = img.url.trim();
    if (!url) continue;
    if (seenUrls.has(url)) {
      errors.images = "Duplicate image selected in the product gallery.";
      break;
    }
    seenUrls.add(url);
  }

  if (values.physical) {
    const hsn = values.hsn.trim();
    if (values.active && !hsn) {
      errors.hsn = "Physical active products require a 4, 6, or 8 digit HSN code.";
    } else if (hsn && !isValidHsn(hsn)) {
      errors.hsn = "HSN must be 4, 6, or 8 digits.";
    }

    const checkDim = (
      field: "weightGrams" | "lengthCm" | "breadthCm" | "heightCm",
      label: string,
      min: number,
      integerOnly = false,
    ) => {
      const value = values[field];
      const isEmpty = value === 0 || Number.isNaN(value);
      if (isEmpty) {
        if (values.active) {
          errors[field] = `${label} is required for active physical products.`;
        }
        return;
      }
      if (!Number.isFinite(value) || value < min || (integerOnly && !Number.isInteger(value))) {
        errors[field] = integerOnly
          ? `${label} must be a whole number of at least ${min}.`
          : `${label} must be at least ${min}.`;
      }
    };

    checkDim("weightGrams", "Weight (g)", 1, true);
    checkDim("lengthCm", "Length (cm)", 0.5);
    checkDim("breadthCm", "Breadth (cm)", 0.5);
    checkDim("heightCm", "Height (cm)", 0.5);
  }

  if (mode === "publish" && !values.concerns.length) {
    errors.concerns = "Select at least one skin concern.";
  }
  if (mode === "publish" && !values.skinTypes.length) {
    errors.skinTypes = "Select at least one skin type.";
  }

  const validIngredients = values.ingredients.filter(
    (item) => item.name.trim() && item.benefit.trim(),
  );
  if (mode === "publish" && !validIngredients.length) {
    errors.ingredients = "Add at least one ingredient with name and benefit.";
  }
  if (mode === "publish") {
    const visible = values.images.filter(
      (img) =>
        img.url.trim() &&
        img.isPublic !== false &&
        (img.resourceType || "image") !== "video",
    );
    if (!visible.length) {
      errors.images = "Add at least one visible primary image before publishing.";
    }
  }

  return errors;
}

export function buildProductPayload<
  T extends ProductFormValidationInput & {
    badge: string;
    imageUrl: string;
    pairsWith: string;
  },
>(values: T) {
  const orderedImages = values.images.map((item, idx) => ({
    url: item.url.trim(),
    alt: item.alt?.trim() || null,
    sort: idx,
    ...(item.storageProvider ? { storageProvider: item.storageProvider } : {}),
    ...(item.publicId ? { publicId: item.publicId } : {}),
    ...(item.resourceType ? { resourceType: item.resourceType } : {}),
    ...(item.format ? { format: item.format } : {}),
    ...(typeof item.width === "number" && item.width > 0 ? { width: item.width } : {}),
    ...(typeof item.height === "number" && item.height > 0 ? { height: item.height } : {}),
    ...(typeof item.bytes === "number" && item.bytes > 0 ? { bytes: item.bytes } : {}),
    ...(typeof item.version === "number" && item.version > 0 ? { version: item.version } : {}),
    ...(item.sha256 ? { sha256: item.sha256 } : {}),
    isPublic: item.isPublic !== false,
    isPrimary: Boolean(item.isPrimary),
    ...(typeof item.duration === "number" ? { duration: item.duration } : {}),
    ...(item.posterUrl ? { posterUrl: item.posterUrl } : {}),
  }));
  const trimmedHsn = values.hsn.trim();

  const {
    weightGrams,
    lengthCm,
    breadthCm,
    heightCm,
    hsn: _hsn,
    badge,
    imageUrl,
    images: _images,
    pairsWith,
    ingredients,
    gstPercent,
    ...rest
  } = values;

  return {
    ...rest,
    price: values.price > 0 ? values.price : null,
    mrp: values.mrp > 0 ? values.mrp : null,
    sku: values.sku.trim() || null,
    ...(gstPercent >= 0 && isPermittedGst(gstPercent) ? { gstPercent } : {}),
    promotionalPrice: "promotionalPrice" in values && Number((values as { promotionalPrice?: number }).promotionalPrice) > 0
      ? (values as { promotionalPrice?: number }).promotionalPrice
      : null,
    badge: badge || null,
    imageUrl: imageUrl.trim() || orderedImages[0]?.url || null,
    images: orderedImages,
    ...(trimmedHsn ? { hsn: trimmedHsn } : {}),
    ...(weightGrams > 0 ? { weightGrams } : {}),
    ...(lengthCm > 0 ? { lengthCm } : {}),
    ...(breadthCm > 0 ? { breadthCm } : {}),
    ...(heightCm > 0 ? { heightCm } : {}),
    pairsWith: pairsWith
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    ingredients: ingredients.filter(
      (item) => item.name.trim() && item.benefit.trim(),
    ),
  };
}
