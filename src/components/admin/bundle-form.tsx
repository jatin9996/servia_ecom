"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { mediaUrl } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Bundle, BundleMedia, Product } from "@/lib/types";

type MediaAsset = {
  id: string;
  url: string;
  originalName?: string;
  filename?: string;
  category?: string;
  resourceType?: string;
  format?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  publicId?: string | null;
  storageProvider?: "local" | "cloudinary";
  posterUrl?: string | null;
  duration?: number | null;
};

type ComponentDraft = {
  productId: string;
  variantId: string;
  qty: number;
};

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function toDatetimeLocal(iso?: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 16);
}

export function BundleForm({
  bundle,
  products,
}: {
  bundle?: Bundle;
  products: Product[];
}) {
  const router = useRouter();
  const isEdit = Boolean(bundle?.id);

  const [name, setName] = useState(bundle?.name ?? "");
  const [slug, setSlug] = useState(bundle?.slug ?? "");
  const [sku, setSku] = useState(bundle?.sku ?? "");
  const [description, setDescription] = useState(bundle?.description ?? "");
  const [whenToUse, setWhenToUse] = useState(bundle?.whenToUse ?? "AM + PM");
  const [price, setPrice] = useState(bundle?.price != null ? String(bundle.price) : "");
  const [promotionalPrice, setPromotionalPrice] = useState(
    bundle?.promotionalPrice != null ? String(bundle.promotionalPrice) : "",
  );
  const [promoStartsAt, setPromoStartsAt] = useState(toDatetimeLocal(bundle?.promoStartsAt));
  const [promoEndsAt, setPromoEndsAt] = useState(toDatetimeLocal(bundle?.promoEndsAt));
  const [seoTitle, setSeoTitle] = useState(bundle?.seoTitle ?? "");
  const [seoDescription, setSeoDescription] = useState(bundle?.seoDescription ?? "");
  const [isFeatured, setIsFeatured] = useState(Boolean(bundle?.isFeatured));
  const [featured, setFeatured] = useState(String(bundle?.featured ?? 50));

  const [components, setComponents] = useState<ComponentDraft[]>(
    bundle?.components.length
      ? bundle.components.map((c) => ({
          productId: c.productId,
          variantId: c.variantId ?? "",
          qty: c.qty,
        }))
      : [],
  );
  const [media, setMedia] = useState<BundleMedia[]>(bundle?.media ?? []);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [libraryAssets, setLibraryAssets] = useState<MediaAsset[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const productMap = useMemo(
    () => new Map(products.map((p) => [p.id, p])),
    [products],
  );

  const pricingPreview = useMemo(() => {
    const combinedMrp = components.reduce((sum, c) => {
      const p = productMap.get(c.productId);
      if (!p) return sum;
      const v = c.variantId ? p.variants?.find((x) => x.id === c.variantId) : null;
      const unit = v?.mrp ?? p.mrp ?? v?.price ?? p.price ?? 0;
      return sum + unit * Math.max(0, c.qty);
    }, 0);
    const selling = Number(price) || 0;
    const promo = Number(promotionalPrice) || 0;
    const effective = promo > 0 ? promo : selling;
    const savings = effective > 0 ? Math.max(0, combinedMrp - effective) : 0;
    const discountPercent =
      effective > 0 && combinedMrp > effective
        ? Math.round((savings / combinedMrp) * 100)
        : 0;
    return { combinedMrp, effective, savings, discountPercent };
  }, [components, productMap, price, promotionalPrice]);

  async function openLibrary() {
    setPickerOpen(true);
    setLibraryLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/media/products", { cache: "no-store" });
      const json = (await res.json().catch(() => null)) as { assets?: MediaAsset[] } | null;
      if (res.ok && Array.isArray(json?.assets)) {
        setLibraryAssets(json.assets);
      } else {
        setError("Could not load media library.");
      }
    } finally {
      setLibraryLoading(false);
    }
  }

  function addMediaAsset(asset: MediaAsset) {
    if (media.some((m) => m.url === asset.url)) return;
    const next: BundleMedia = {
      url: asset.url,
      alt: asset.originalName || name || "Bundle media",
      storageProvider: asset.storageProvider === "cloudinary" ? "cloudinary" : "local",
      publicId: asset.publicId ?? null,
      resourceType: asset.resourceType === "video" ? "video" : "image",
      format: asset.format ?? null,
      width: asset.width ?? null,
      height: asset.height ?? null,
      bytes: asset.bytes ?? null,
      posterUrl: asset.posterUrl ?? null,
      duration: asset.duration ?? null,
      isPublic: true,
      isPrimary:
        !media.some((m) => m.isPrimary && m.resourceType !== "video") &&
        asset.resourceType !== "video",
    };
    setMedia((cur) => [...cur, next]);
  }

  function payload() {
    return {
      name: name.trim(),
      slug: (slug || slugify(name)).trim(),
      sku: sku.trim() || null,
      description: description.trim(),
      whenToUse: whenToUse.trim() || "AM + PM",
      price: price.trim() ? Number(price) : null,
      promotionalPrice: promotionalPrice.trim() ? Number(promotionalPrice) : null,
      promoStartsAt: promoStartsAt ? new Date(promoStartsAt).toISOString() : null,
      promoEndsAt: promoEndsAt ? new Date(promoEndsAt).toISOString() : null,
      seoTitle: seoTitle.trim() || null,
      seoDescription: seoDescription.trim() || null,
      isFeatured,
      featured: Number(featured) || 50,
      components: components
        .filter((c) => c.productId)
        .map((c, idx) => ({
          productId: c.productId,
          variantId: c.variantId || null,
          qty: Math.max(1, Math.floor(c.qty || 1)),
          sort: idx,
        })),
      media: media.map((m, idx) => ({ ...m, sort: idx })),
    };
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setError("");
    setMessage("");
    setFieldErrors({});
    try {
      const url = isEdit ? `/api/admin/bundles/${bundle!.id}` : "/api/admin/bundles";
      const method = isEdit ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload()),
      });
      const json = (await res.json().catch(() => null)) as {
        id?: string;
        error?: string;
        message?: string;
      } | null;
      if (!res.ok) {
        setError(json?.error || json?.message || "Could not save bundle.");
        return;
      }
      setMessage(isEdit ? "Bundle updated." : "Draft bundle created.");
      if (!isEdit && json?.id) {
        router.push(`/admin/bundles/${json.id}`);
        router.refresh();
      } else {
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function runAction(action: "publish" | "unpublish" | "archive" | "duplicate") {
    if (!bundle?.id) return;
    setSaving(true);
    setError("");
    setMessage("");
    setFieldErrors({});
    try {
      const res = await fetch(`/api/admin/bundles/${bundle.id}/${action}`, {
        method: "POST",
      });
      const json = (await res.json().catch(() => null)) as {
        id?: string;
        error?: string;
        message?: string;
        errors?: Record<string, string>;
      } | null;
      if (!res.ok) {
        if (json?.errors) setFieldErrors(json.errors);
        setError(json?.error || json?.message || `Could not ${action} bundle.`);
        return;
      }
      if (action === "duplicate" && json?.id) {
        router.push(`/admin/bundles/${json.id}`);
        router.refresh();
        return;
      }
      setMessage(
        action === "publish"
          ? "Bundle published."
          : action === "unpublish"
            ? "Bundle moved to draft."
            : "Bundle archived.",
      );
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-6">
      {(error || message) && (
        <div
          className={`rounded border px-4 py-3 text-body-sm ${
            error
              ? "border-error bg-error/10 text-error"
              : "border-primary bg-primary/10 text-primary"
          }`}
        >
          {error || message}
          {Object.entries(fieldErrors).map(([k, v]) => (
            <div key={k} className="mt-1 font-mono text-mono-sm">
              {k}: {v}
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="submit" disabled={saving} className="btn">
            {saving ? "Saving…" : isEdit ? "Save changes" : "Save draft bundle"}
          </button>
          {isEdit && (
            <>
              {bundle!.active ? (
                <button
                  type="button"
                  onClick={() => runAction("unpublish")}
                  disabled={saving}
                  className="btn-line"
                >
                  Unpublish
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => runAction("publish")}
                  disabled={saving}
                  className="btn-line"
                >
                  Publish
                </button>
              )}
              <button
                type="button"
                onClick={() => runAction("duplicate")}
                disabled={saving}
                className="btn-line"
              >
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => runAction("archive")}
                disabled={saving}
                className="btn-line"
              >
                Archive
              </button>
              <Link href={`/admin/bundles/${bundle!.id}/preview`} className="btn-line">
                Preview
              </Link>
            </>
          )}
        </div>
        <Link href="/admin/bundles" className="text-body-sm text-primary underline">
          ← Back to bundles
        </Link>
      </div>

      {/* Basic Details */}
      <section className="grid gap-4 rounded-md border border-outline-variant bg-surface-lowest p-5 md:grid-cols-2">
        <h2 className="font-title text-title-sm text-on-surface md:col-span-2">
          Basic information
        </h2>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Bundle name *</span>
          <input
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (!isEdit && !slug) setSlug(slugify(e.target.value));
            }}
            required
            className="input"
            placeholder="e.g. SERAGLO + SERASOFT Routine Duo"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Slug *</span>
          <input
            value={slug}
            onChange={(e) => setSlug(slugify(e.target.value))}
            required
            className="input font-mono"
            placeholder="seraglo-serasoft-duo"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Bundle SKU</span>
          <input
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            className="input font-mono"
            placeholder="Optional"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">When to use</span>
          <input
            value={whenToUse}
            onChange={(e) => setWhenToUse(e.target.value)}
            className="input"
            placeholder="AM + PM"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
          <span className="font-medium">Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="input"
          />
        </label>
      </section>

      {/* Components */}
      <section className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-lowest p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-sm text-on-surface">
            Included products &amp; variants
          </h2>
          <button
            type="button"
            className="btn-line"
            onClick={() =>
              setComponents((cur) => [
                ...cur,
                { productId: products[0]?.id ?? "", variantId: "", qty: 1 },
              ])
            }
          >
            + Add component
          </button>
        </div>
        {components.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            No components yet. Add existing products to compose this combo.
          </p>
        ) : (
          <div className="flex flex-col gap-3">
            {components.map((comp, idx) => {
              const prod = productMap.get(comp.productId);
              const variants = prod?.variants ?? [];
              return (
                <div
                  key={idx}
                  className="grid min-w-0 gap-3 rounded border border-outline-variant bg-surface-low p-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_90px_auto]"
                >
                  <select
                    value={comp.productId}
                    onChange={(e) => {
                      const nextId = e.target.value;
                      setComponents((cur) =>
                        cur.map((c, i) =>
                          i === idx ? { ...c, productId: nextId, variantId: "" } : c,
                        ),
                      );
                    }}
                    className="input min-w-0 w-full"
                  >
                    <option value="">Select product…</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.active ? "Active" : "Draft"}, stock {p.stock})
                      </option>
                    ))}
                  </select>
                  <select
                    value={comp.variantId}
                    onChange={(e) =>
                      setComponents((cur) =>
                        cur.map((c, i) =>
                          i === idx ? { ...c, variantId: e.target.value } : c,
                        ),
                      )
                    }
                    className="input min-w-0 w-full"
                    disabled={!variants.length}
                  >
                    <option value="">Default product</option>
                    {variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.name} (stock {v.stock})
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={comp.qty}
                    onChange={(e) =>
                      setComponents((cur) =>
                        cur.map((c, i) =>
                          i === idx ? { ...c, qty: Math.max(1, Number(e.target.value) || 1) } : c,
                        ),
                      )
                    }
                    className="input min-w-0 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => setComponents((cur) => cur.filter((_, i) => i !== idx))}
                    className="btn-line shrink-0 whitespace-nowrap text-error"
                  >
                    Remove
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Pricing */}
      <section className="grid gap-4 rounded-md border border-outline-variant bg-surface-lowest p-5 md:grid-cols-2 lg:grid-cols-4">
        <h2 className="font-title text-title-sm text-on-surface md:col-span-2 lg:col-span-4">
          Pricing &amp; promotion
        </h2>
        <div className="rounded border border-outline-variant bg-surface-low p-3 text-body-sm">
          <div className="text-on-surface-variant">Combined MRP (auto)</div>
          <div className="mt-1 font-title text-title-md">{inr(pricingPreview.combinedMrp)}</div>
        </div>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Bundle selling price (₹)</span>
          <input
            type="number"
            min={1}
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="input"
            placeholder="Leave blank for draft"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Promotional price (₹)</span>
          <input
            type="number"
            min={1}
            value={promotionalPrice}
            onChange={(e) => setPromotionalPrice(e.target.value)}
            className="input"
            placeholder="Optional"
          />
        </label>
        <div className="rounded border border-outline-variant bg-surface-low p-3 text-body-sm">
          <div className="text-on-surface-variant">Savings (auto)</div>
          <div className="mt-1 font-title text-title-md text-primary">
            {inr(pricingPreview.savings)} ({pricingPreview.discountPercent}%)
          </div>
        </div>
        <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
          <span className="font-medium">Promo starts</span>
          <input
            type="datetime-local"
            value={promoStartsAt}
            onChange={(e) => setPromoStartsAt(e.target.value)}
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
          <span className="font-medium">Promo ends</span>
          <input
            type="datetime-local"
            value={promoEndsAt}
            onChange={(e) => setPromoEndsAt(e.target.value)}
            className="input"
          />
        </label>
      </section>

      {/* Media Gallery */}
      <section className="flex flex-col gap-4 rounded-md border border-outline-variant bg-surface-lowest p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-title text-title-sm text-on-surface">
            Bundle images &amp; videos
          </h2>
          <button type="button" onClick={openLibrary} className="btn-line">
            Select from media library
          </button>
        </div>
        {media.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            No media selected. Choose an existing combo image from the media library.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {media.map((m, idx) => (
              <div
                key={`${m.url}-${idx}`}
                className="flex flex-col gap-2 rounded border border-outline-variant bg-surface-low p-2"
              >
                <div className="aspect-square overflow-hidden rounded bg-surface-lowest">
                  {m.resourceType === "video" ? (
                    <video src={mediaUrl(m.url)} controls className="h-full w-full object-cover" />
                  ) : (
                    <img
                      src={mediaUrl(m.url)}
                      alt={m.alt || "Bundle image"}
                      className="h-full w-full object-contain p-2"
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-1 text-mono-sm">
                  {m.resourceType !== "video" && (
                    <button
                      type="button"
                      onClick={() =>
                        setMedia((cur) =>
                          cur.map((x, i) => ({ ...x, isPrimary: i === idx })),
                        )
                      }
                      className={m.isPrimary ? "font-bold text-primary" : "text-on-surface-variant underline"}
                    >
                      {m.isPrimary ? "Primary" : "Set primary"}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setMedia((cur) =>
                        cur.map((x, i) => (i === idx ? { ...x, isPublic: !(x.isPublic !== false) } : x)),
                      )
                    }
                    className="text-on-surface-variant underline"
                  >
                    {m.isPublic === false ? "Hidden" : "Visible"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setMedia((cur) => cur.filter((_, i) => i !== idx))}
                    className="text-error underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* SEO & Display */}
      <section className="grid gap-4 rounded-md border border-outline-variant bg-surface-lowest p-5 md:grid-cols-2">
        <h2 className="font-title text-title-sm text-on-surface md:col-span-2">
          SEO &amp; storefront display
        </h2>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">SEO title</span>
          <input
            value={seoTitle}
            onChange={(e) => setSeoTitle(e.target.value)}
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Sort priority (lower = first)</span>
          <input
            type="number"
            min={0}
            value={featured}
            onChange={(e) => setFeatured(e.target.value)}
            className="input"
          />
        </label>
        <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
          <span className="font-medium">SEO description</span>
          <textarea
            value={seoDescription}
            onChange={(e) => setSeoDescription(e.target.value)}
            rows={2}
            className="input"
          />
        </label>
        <label className="flex items-center gap-2 text-body-sm">
          <input
            type="checkbox"
            checked={isFeatured}
            onChange={(e) => setIsFeatured(e.target.checked)}
          />
          <span>Feature this bundle on storefront</span>
        </label>
      </section>

      {/* Media Library Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-md border border-outline-variant bg-surface-lowest p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-title text-title-md">Select from media library</h3>
              <button type="button" onClick={() => setPickerOpen(false)} className="btn-line">
                Close
              </button>
            </div>
            {libraryLoading ? (
              <p className="py-8 text-center text-body-sm text-on-surface-variant">Loading…</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-4">
                {libraryAssets.map((asset) => {
                  const selected = media.some((m) => m.url === asset.url);
                  return (
                    <button
                      type="button"
                      key={asset.id}
                      onClick={() => addMediaAsset(asset)}
                      disabled={selected}
                      className={`flex flex-col gap-2 rounded border p-2 text-left transition-colors ${
                        selected
                          ? "border-primary bg-primary/10 opacity-70"
                          : "border-outline-variant hover:border-primary"
                      }`}
                    >
                      <div className="aspect-square overflow-hidden rounded bg-surface-low">
                        {asset.resourceType === "video" ? (
                          <div className="flex h-full items-center justify-center font-mono text-mono-sm">
                            VIDEO
                          </div>
                        ) : (
                          <img
                            src={mediaUrl(asset.url)}
                            alt={asset.originalName || asset.filename || "Asset"}
                            className="h-full w-full object-contain p-1"
                          />
                        )}
                      </div>
                      <span className="truncate text-mono-sm">
                        {asset.originalName || asset.filename}
                      </span>
                      <span className="text-mono-sm text-on-surface-variant">
                        {asset.category || "library"} {selected ? "· Added" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </form>
  );
}
