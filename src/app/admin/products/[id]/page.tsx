import { notFound } from "next/navigation";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";
import { StockAdjust } from "@/components/admin/stock-adjust";
import { getProductById, inventoryLedger } from "@/server/data";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [found, ledger] = await Promise.all([getProductById(id), inventoryLedger(id)]);
  if (!found) notFound();
  const product = {
    ...found,
    ingredients: [...found.ingredients].sort((a, b) => a.sort - b.sort),
  };
  const initial: ProductFormValues = {
    name: product.name,
    slug: product.slug,
    concernLine: product.concernLine,
    description: product.description,
    howToUse: product.howToUse,
    doctorNote: product.doctorNote,
    price: product.price ?? 0,
    mrp: product.mrp ?? 0,
    sku: product.sku ?? "",
    stock: product.stock,
    imageUrl: product.imageUrl ?? "",
    images: (product.images ?? [])
      .slice()
      .sort((a, b) => (a.sort ?? 0) - (b.sort ?? 0))
      .map((img, idx) => ({
        id: img.id,
        url: img.url,
        alt: img.alt ?? "",
        sort: img.sort ?? idx,
        storageProvider: img.storageProvider,
        publicId: img.publicId,
        resourceType: img.resourceType,
        format: img.format,
        width: img.width,
        height: img.height,
        bytes: img.bytes,
        version: img.version,
        sha256: img.sha256,
        isPrimary: img.isPrimary,
        isPublic: img.isPublic,
        duration: img.duration,
        posterUrl: img.posterUrl,
      })),
    hsn: product.hsn ?? "",
    weightGrams: product.weightGrams ?? 0,
    lengthCm: product.lengthCm ?? 0,
    breadthCm: product.breadthCm ?? 0,
    heightCm: product.heightCm ?? 0,
    gstPercent: product.gstPercent ?? -1,
    shippingType: product.shippingType ?? "SURFACE",
    fragile: product.fragile ?? false,
    physical: product.physical ?? true,
    category: product.category,
    concerns: product.concerns,
    skinTypes: product.skinTypes,
    pairsWith: product.pairsWith.join(", "),
    accent: product.accent,
    mark: product.mark,
    size: product.size,
    whenToUse: product.whenToUse,
    badge: product.badge ?? "",
    featured: product.featured,
    active: product.active,
    ingredients: product.ingredients.map((item) => ({
      name: item.name,
      concentration: item.concentration,
      benefit: item.benefit,
    })),
    brand: product.brand ?? "Seravia Lifesciences",
    seoTitle: product.seoTitle ?? "",
    seoDescription: product.seoDescription ?? "",
    socialImageUrl: product.socialImageUrl ?? "",
    fullIngredients: product.fullIngredients ?? "",
    precautions: product.precautions ?? "",
    lowStockThreshold: product.lowStockThreshold ?? 12,
    inventoryConfirmed: product.inventoryConfirmed ?? false,
    shippingEligible: product.shippingEligible ?? true,
    codEligible: product.codEligible ?? true,
    isBestseller: product.isBestseller ?? false,
    isNewArrival: product.isNewArrival ?? false,
    customBadge: product.customBadge ?? "",
    promotionalPrice: product.promotionalPrice ?? 0,
    promoStartsAt: product.promoStartsAt ?? "",
    promoEndsAt: product.promoEndsAt ?? "",
    trackInventory: product.trackInventory ?? true,
    subcategory: product.subcategory ?? "",
    quantity: product.quantity ?? 0,
    measurementUnit: product.measurementUnit ?? "",
    relatedSlugs: (product.relatedSlugs ?? []).join(", "),
    benefits: (product.benefits ?? []).join("\n"),
    faqs: product.faqs ?? [],
    variants: product.variants ?? [],
  };
  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">{product.name}</h1>
      <div className="mt-6 flex flex-col gap-gutter-lg">
        <ProductForm initial={initial} id={product.id} />
        <StockAdjust productId={product.id} />
        {ledger && ledger.entries.length > 0 ? (
          <div className="max-w-3xl rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
            <h2 className="font-title text-title-lg text-on-surface">
              Ledger · {ledger.stock} on hand
            </h2>
            <ul className="mt-3 divide-y divide-outline-variant">
              {ledger.entries.slice(0, 8).map((entry) => (
                <li key={entry.id} className="flex flex-wrap justify-between gap-2 py-2 font-body text-body-md">
                  <span>
                    {entry.type} {entry.qty > 0 ? `+${entry.qty}` : entry.qty}
                    {entry.reason ? ` · ${entry.reason}` : ""}
                  </span>
                  <span className="font-mono text-mono-sm text-on-surface-variant">
                    bal {entry.balance}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </div>
    </div>
  );
}
