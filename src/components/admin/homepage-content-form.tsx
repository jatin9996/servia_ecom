"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mediaUrl } from "@/lib/media";
import type { Bundle, GalleryImageItem, Product, StoreSettings } from "@/lib/types";
import { MediaPickerButton } from "@/components/admin/media-picker-button";

export function HomepageContentForm({
  initial,
  products,
  bundles,
}: {
  initial: StoreSettings;
  products: Product[];
  bundles: Bundle[];
}) {
  const router = useRouter();
  const [promoImageUrl, setPromoImageUrl] = useState<string | null>(initial.promoImageUrl ?? null);
  const [promoHeading, setPromoHeading] = useState(initial.promoHeading ?? "");
  const [promoBody, setPromoBody] = useState(initial.promoBody ?? "");
  const [promoCtaLabel, setPromoCtaLabel] = useState(initial.promoCtaLabel ?? "");
  const [promoCtaHref, setPromoCtaHref] = useState(initial.promoCtaHref ?? "");

  const [gallery, setGallery] = useState<GalleryImageItem[]>(
    Array.isArray(initial.galleryImages) ? initial.galleryImages : [],
  );

  const [philosophyImageUrl, setPhilosophyImageUrl] = useState<string | null>(
    initial.philosophyImageUrl ?? null,
  );
  const [philosophyHeading, setPhilosophyHeading] = useState(initial.philosophyHeading ?? "");
  const [philosophyBody, setPhilosophyBody] = useState(initial.philosophyBody ?? "");

  const [featuredProductIds, setFeaturedProductIds] = useState<string[]>(
    initial.featuredProductIds ?? [],
  );
  const [featuredBundleIds, setFeaturedBundleIds] = useState<string[]>(
    initial.featuredBundleIds ?? [],
  );

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function toggleOrdered(list: string[], id: string, setter: (next: string[]) => void) {
    if (list.includes(id)) setter(list.filter((x) => x !== id));
    else setter([...list, id]);
  }

  function moveGallery(idx: number, dir: -1 | 1) {
    const next = [...gallery];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setGallery(next);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/store-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promoImageUrl: promoImageUrl || null,
          promoHeading: promoHeading.trim() || null,
          promoBody: promoBody.trim() || null,
          promoCtaLabel: promoCtaLabel.trim() || null,
          promoCtaHref: promoCtaHref.trim() || null,
          galleryImages: gallery,
          philosophyImageUrl: philosophyImageUrl || null,
          philosophyHeading: philosophyHeading.trim() || null,
          philosophyBody: philosophyBody.trim() || null,
          featuredProductIds,
          featuredBundleIds,
        }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not save homepage content.");
        return;
      }
      setMessage("Homepage content saved. Storefront reflects changes on refresh.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  const publishedProducts = products.filter((p) => p.active && !p.archivedAt);
  const publishedBundles = bundles.filter((b) => b.active && !b.archivedAt);

  return (
    <form onSubmit={save} className="mt-6 flex max-w-4xl flex-col gap-6">
      {error ? (
        <div className="rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded border border-primary bg-primary/10 px-4 py-3 text-body-sm text-primary">
          {message}
        </div>
      ) : null}

      {/* Mid-page promo section */}
      <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <h2 className="font-title text-title-sm">Mid-page Promotional Banner</h2>
        <MediaPickerButton
          label="Promotional image"
          hint="~3:1 wide landscape (320–440px tall)"
          valueUrl={promoImageUrl}
          onSelect={(a) => setPromoImageUrl(a.url)}
          onClear={() => setPromoImageUrl(null)}
        />
        <div className="grid gap-4 md:grid-cols-2">
          <input
            className="field"
            placeholder="Heading (leave blank to hide text)"
            value={promoHeading}
            onChange={(e) => setPromoHeading(e.target.value)}
          />
          <input
            className="field"
            placeholder="Description"
            value={promoBody}
            onChange={(e) => setPromoBody(e.target.value)}
          />
          <input
            className="field"
            placeholder="Button label (optional)"
            value={promoCtaLabel}
            onChange={(e) => setPromoCtaLabel(e.target.value)}
          />
          <input
            className="field"
            placeholder="Button destination (e.g. /shop)"
            value={promoCtaHref}
            onChange={(e) => setPromoCtaHref(e.target.value)}
          />
        </div>
      </section>

      {/* Gallery */}
      <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <h2 className="font-title text-title-sm">Homepage Gallery (1:1 square)</h2>
        <MediaPickerButton
          label="Add image to gallery"
          hint="1:1 square aspect ratio"
          valueUrl={null}
          onSelect={(a) => {
            if (gallery.some((g) => g.url === a.url)) return;
            setGallery((cur) => [
              ...cur,
              { assetId: a.id, url: a.url, alt: a.originalName || a.filename || "Gallery image" },
            ]);
          }}
        />
        {gallery.length === 0 ? (
          <p className="text-body-sm text-on-surface-variant">
            No gallery images configured — section stays hidden on storefront.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            {gallery.map((g, idx) => (
              <div
                key={`${g.url}-${idx}`}
                className="flex flex-col gap-2 rounded border border-outline-variant bg-surface-low p-2"
              >
                <img
                  src={mediaUrl(g.url)}
                  alt={g.alt || "Gallery"}
                  className="aspect-square w-full rounded bg-surface-lowest object-cover"
                />
                <input
                  className="field text-xs"
                  placeholder="Alt text"
                  value={g.alt ?? ""}
                  onChange={(e) =>
                    setGallery((cur) =>
                      cur.map((x, i) => (i === idx ? { ...x, alt: e.target.value } : x)),
                    )
                  }
                />
                <div className="flex items-center justify-between text-mono-sm">
                  <div className="flex gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveGallery(idx, -1)}
                      className="rounded border border-outline-variant px-1.5 disabled:opacity-30"
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      disabled={idx === gallery.length - 1}
                      onClick={() => moveGallery(idx, 1)}
                      className="rounded border border-outline-variant px-1.5 disabled:opacity-30"
                    >
                      →
                    </button>
                  </div>
                  <button
                    type="button"
                    className="text-error underline"
                    onClick={() => setGallery((cur) => cur.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Philosophy */}
      <section className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <h2 className="font-title text-title-sm">Brand Philosophy Section</h2>
        <MediaPickerButton
          label="Philosophy image"
          hint="4:5 portrait aspect ratio"
          valueUrl={philosophyImageUrl}
          onSelect={(a) => setPhilosophyImageUrl(a.url)}
          onClear={() => setPhilosophyImageUrl(null)}
        />
        <input
          className="field"
          placeholder="Heading (optional — leave blank to use default copy)"
          value={philosophyHeading}
          onChange={(e) => setPhilosophyHeading(e.target.value)}
        />
        <textarea
          className="field min-h-24"
          placeholder="Body text (optional)"
          value={philosophyBody}
          onChange={(e) => setPhilosophyBody(e.target.value)}
        />
      </section>

      {/* Featured Products & Combos */}
      <section className="grid gap-6 rounded-xl border border-outline-variant bg-surface-lowest p-6 md:grid-cols-2">
        <div>
          <h2 className="font-title text-title-sm">Featured Products</h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Leave all unchecked to show all published products automatically.
          </p>
          <div className="mt-3 space-y-2">
            {publishedProducts.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">No published products yet.</p>
            ) : (
              publishedProducts.map((p) => (
                <label
                  key={p.id}
                  className="flex cursor-pointer items-center gap-2 rounded border border-outline-variant bg-surface-low px-3 py-2 text-body-sm"
                >
                  <input
                    type="checkbox"
                    checked={featuredProductIds.includes(p.id)}
                    onChange={() =>
                      toggleOrdered(featuredProductIds, p.id, setFeaturedProductIds)
                    }
                  />
                  <span className="flex-1 truncate">{p.name}</span>
                </label>
              ))
            )}
          </div>
        </div>
        <div>
          <h2 className="font-title text-title-sm">Featured Combos</h2>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Leave all unchecked to show all published bundles automatically.
          </p>
          <div className="mt-3 space-y-2">
            {publishedBundles.length === 0 ? (
              <p className="text-body-sm text-on-surface-variant">No published bundles yet.</p>
            ) : (
              publishedBundles.map((b) => (
                <label
                  key={b.id}
                  className="flex cursor-pointer items-center gap-2 rounded border border-outline-variant bg-surface-low px-3 py-2 text-body-sm"
                >
                  <input
                    type="checkbox"
                    checked={featuredBundleIds.includes(b.id)}
                    onChange={() =>
                      toggleOrdered(featuredBundleIds, b.id, setFeaturedBundleIds)
                    }
                  />
                  <span className="flex-1 truncate">{b.name}</span>
                </label>
              ))
            )}
          </div>
        </div>
      </section>

      <div>
        <button type="submit" disabled={saving} className="btn">
          {saving ? "Saving…" : "Save Homepage Content"}
        </button>
      </div>
    </form>
  );
}
