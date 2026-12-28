import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import { mediaUrl } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Bundle } from "@/lib/types";
import { ProductGallery } from "@/components/product/gallery";
import { BundleAddToCart } from "@/components/product/bundle-add-to-cart";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const res = await nestFetch<Bundle>(`/bundles/${encodeURIComponent(slug)}`);
  if (!res.ok || !res.data) return { title: "Bundle not found" };
  return {
    title: res.data.seoTitle || res.data.name,
    description: res.data.seoDescription || res.data.description,
  };
}

export default async function BundleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await nestFetch<Bundle>(`/bundles/${encodeURIComponent(slug)}`);
  if (!res.ok || !res.data) notFound();
  const bundle = res.data;
  const price = bundle.sellingPrice ?? bundle.price ?? 0;
  const publicMedia = bundle.media.filter((m) => m.isPublic !== false);

  return (
    <div className="page flex flex-col gap-gutter-xl py-gutter-xl">
      <nav className="text-body-sm text-on-surface-variant">
        <Link href="/bundles" className="hover:text-primary">
          Routine Kits &amp; Bundles
        </Link>
        <span className="mx-2">/</span>
        <span className="text-on-surface">{bundle.name}</span>
      </nav>

      <div className="grid gap-gutter-xl lg:grid-cols-12">
        <div className="lg:col-span-5">
          <ProductGallery
            name={bundle.name}
            imageUrl={bundle.imageUrl}
            images={publicMedia}
            accent="#0F294D"
            mark={bundle.sku || "KIT"}
            showInfoTabs={false}
          />
        </div>

        <div className="flex flex-col gap-5 lg:col-span-7">
          <div>
            <span className="font-mono text-mono-sm uppercase text-secondary">
              {bundle.whenToUse || "Combo"} {bundle.sku ? `· ${bundle.sku}` : ""}
            </span>
            <h1 className="mt-2 font-headline text-headline-lg text-on-surface">
              {bundle.name}
            </h1>
            {bundle.description && (
              <p className="mt-3 text-body-md text-on-surface-variant">
                {bundle.description}
              </p>
            )}
          </div>

          <div className="rounded-md border border-outline-variant bg-surface-low p-gutter-md">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-headline text-headline-md text-on-surface">
                {price > 0 ? inr(price) : "—"}
              </span>
              {bundle.combinedMrp > price && price > 0 && (
                <>
                  <span className="text-body-md text-on-surface-variant line-through">
                    {inr(bundle.combinedMrp)}
                  </span>
                  <span className="rounded bg-primary/10 px-2 py-0.5 font-mono text-mono-sm text-primary">
                    Save {inr(bundle.savings)} ({bundle.discountPercent}% off)
                  </span>
                </>
              )}
            </div>
            <p
              className={`mt-2 font-mono text-mono-sm ${
                bundle.inStock ? "text-primary" : "text-error"
              }`}
            >
              {bundle.inStock
                ? `${bundle.availableQty} kit${bundle.availableQty === 1 ? "" : "s"} available from live component stock`
                : "Currently out of stock"}
            </p>
          </div>

          <BundleAddToCart bundle={bundle} />

          <div className="rounded-md border border-outline-variant bg-surface-lowest p-gutter-md">
            <h2 className="font-title text-title-sm text-on-surface">
              What&apos;s included in this combo
            </h2>
            <ul className="mt-3 divide-y divide-outline-variant">
              {bundle.components.map((comp, idx) => (
                <li
                  key={comp.id ?? `${comp.productId}-${idx}`}
                  className="flex items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    {comp.productImageUrl && (
                      <img
                        src={mediaUrl(comp.productImageUrl)}
                        alt={comp.productName || "Component"}
                        className="h-12 w-12 rounded border border-outline-variant bg-surface-low object-contain p-1"
                      />
                    )}
                    <div>
                      <Link
                        href={comp.productSlug ? `/shop/${comp.productSlug}` : "/shop"}
                        className="font-title text-body-md text-on-surface hover:text-primary"
                      >
                        {comp.productName}
                      </Link>
                      {comp.variantName && (
                        <p className="text-body-sm text-on-surface-variant">
                          Variant: {comp.variantName}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-mono text-mono-sm text-on-surface">× {comp.qty}</p>
                    {typeof comp.productMrp === "number" && (
                      <p className="text-body-sm text-on-surface-variant">
                        {inr(comp.productMrp * comp.qty)} MRP
                      </p>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
