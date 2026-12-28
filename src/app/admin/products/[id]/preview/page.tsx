import Link from "next/link";
import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import type { Product } from "@/lib/types";
import { ProductGallery } from "@/components/product/gallery";
import { inr } from "@/lib/pricing";

export default async function AdminProductPreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const result = await nestFetch<Product>(`/admin/products/${id}/preview`, {
    auth: true,
  });
  if (!result.ok) notFound();
  const product = result.data;
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">SECURE PREVIEW</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">{product.name}</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Draft preview is admin-only. This product is {product.active ? "published" : "unpublished"}.
        </p>
      </div>
      <ProductGallery
        name={product.name}
        imageUrl={product.imageUrl}
        images={product.images}
        accent={product.accent}
        mark={product.mark}
        size={product.size}
        category={product.category}
        categoryLabel={product.category}
        badge={product.badge}
        whenToUse={product.whenToUse}
        skinTypes={product.skinTypes}
        ingredients={product.ingredients ?? []}
      />
      <p className="font-body text-body-md text-on-surface">{product.description}</p>
      <p className="font-mono text-mono-md">
        {product.price ? inr(product.price) : "Price not set"}
      </p>
      <Link href={`/admin/products/${id}`} className="text-primary underline">
        Back to editor
      </Link>
    </div>
  );
}
