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
    price: product.price,
    mrp: product.mrp,
    sku: product.sku,
    stock: product.stock,
    imageUrl: product.imageUrl ?? "",
    hsn: product.hsn ?? "3304",
    weightGrams: product.weightGrams ?? 0,
    lengthCm: product.lengthCm ?? 0,
    breadthCm: product.breadthCm ?? 0,
    heightCm: product.heightCm ?? 0,
    gstPercent: product.gstPercent ?? 18,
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
