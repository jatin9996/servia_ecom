import Link from "next/link";
import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import { mediaUrl } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Bundle } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function PreviewBundlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const res = await nestFetch<Bundle>(`/admin/bundles/${encodeURIComponent(id)}`, {
    auth: true,
  });
  if (!res.ok || !res.data) notFound();
  const bundle = res.data;
  const price = bundle.sellingPrice ?? bundle.price ?? 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-body-sm text-amber-900">
        <span>
          <strong>Admin Preview</strong> — Status:{" "}
          {bundle.archivedAt ? "Archived" : bundle.active ? "Published" : "Draft (hidden from storefront)"}
        </span>
        <Link href={`/admin/bundles/${bundle.id}`} className="underline">
          ← Back to editor
        </Link>
      </div>

      <div className="grid gap-8 rounded-md border border-outline-variant bg-surface-lowest p-6 lg:grid-cols-2">
        <div className="aspect-square overflow-hidden rounded border border-outline-variant bg-surface-low">
          {bundle.imageUrl ? (
            <img
              src={mediaUrl(bundle.imageUrl)}
              alt={bundle.name}
              className="h-full w-full object-contain p-6"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-body-sm text-on-surface-variant">
              No primary image
            </div>
          )}
        </div>
        <div className="flex flex-col gap-4">
          <span className="font-mono text-mono-sm uppercase text-secondary">
            {bundle.whenToUse} {bundle.sku ? `· ${bundle.sku}` : ""}
          </span>
          <h1 className="font-headline text-headline-lg text-on-surface">
            {bundle.name}
          </h1>
          <p className="text-body-md text-on-surface-variant">
            {bundle.description || "No description provided."}
          </p>
          <div className="flex items-baseline gap-3">
            <span className="font-headline text-headline-md">
              {price > 0 ? inr(price) : "Price unset"}
            </span>
            {bundle.combinedMrp > price && price > 0 && (
              <span className="text-on-surface-variant line-through">
                {inr(bundle.combinedMrp)}
              </span>
            )}
            {bundle.discountPercent > 0 && (
              <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-mono-sm text-primary">
                Save {inr(bundle.savings)} ({bundle.discountPercent}%)
              </span>
            )}
          </div>
          <p className="font-mono text-mono-sm">
            Virtual stock available: {bundle.availableQty}
          </p>
          <div className="border-t border-outline-variant pt-4">
            <h2 className="font-title text-title-sm">Included components</h2>
            <ul className="mt-2 space-y-2 text-body-sm">
              {bundle.components.map((c, idx) => (
                <li key={c.id ?? idx} className="flex justify-between">
                  <span>
                    {c.productName}
                    {c.variantName ? ` (${c.variantName})` : ""}
                  </span>
                  <span className="font-mono">× {c.qty}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
