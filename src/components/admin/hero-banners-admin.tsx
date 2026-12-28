"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { mediaUrl } from "@/lib/media";
import type { HeroBanner } from "@/lib/types";
import { MediaPickerButton } from "@/components/admin/media-picker-button";

type Draft = {
  id?: string;
  name: string;
  heading: string;
  description: string;
  desktopAssetId: string | null;
  desktopImageUrl: string | null;
  mobileAssetId: string | null;
  mobileImageUrl: string | null;
  altText: string;
  ctaLabel: string;
  ctaHref: string;
  sort: number;
  active: boolean;
};

const EMPTY: Draft = {
  name: "",
  heading: "",
  description: "",
  desktopAssetId: null,
  desktopImageUrl: null,
  mobileAssetId: null,
  mobileImageUrl: null,
  altText: "",
  ctaLabel: "",
  ctaHref: "",
  sort: 0,
  active: false,
};

export function HeroBannersAdmin({ initial }: { initial: HeroBanner[] }) {
  const router = useRouter();
  const [banners, setBanners] = useState<HeroBanner[]>(initial);
  const [editing, setEditing] = useState<Draft | null>(null);
  const [previewBanner, setPreviewBanner] = useState<Draft | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function refresh() {
    const res = await fetch("/api/admin/banners", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as HeroBanner[];
      if (Array.isArray(data)) setBanners(data);
    }
    router.refresh();
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (!editing || busy) return;
    setBusy(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        name: editing.name.trim(),
        heading: editing.heading.trim() || null,
        description: editing.description.trim() || null,
        desktopAssetId: editing.desktopAssetId,
        desktopImageUrl: editing.desktopImageUrl,
        mobileAssetId: editing.mobileAssetId,
        mobileImageUrl: editing.mobileImageUrl,
        altText: editing.altText.trim(),
        ctaLabel: editing.ctaLabel.trim() || null,
        ctaHref: editing.ctaHref.trim() || null,
        sort: Number(editing.sort) || 0,
        active: editing.active,
      };
      const url = editing.id
        ? `/api/admin/banners/${encodeURIComponent(editing.id)}`
        : "/api/admin/banners";
      const method = editing.id ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not save banner.");
        return;
      }
      setEditing(null);
      setMessage("Banner saved.");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function toggleActive(banner: HeroBanner) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/banners/${encodeURIComponent(banner.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: !banner.active }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not update banner status.");
        return;
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function move(idx: number, dir: -1 | 1) {
    const next = [...banners];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setBusy(true);
    setError("");
    try {
      const res = await fetch("/api/admin/banners/reorder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: next.map((b) => b.id) }),
      });
      if (!res.ok) {
        setError("Could not reorder banners.");
        return;
      }
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  async function remove(banner: HeroBanner) {
    if (!window.confirm(`Delete banner "${banner.name}"? The underlying media library image will NOT be deleted.`)) {
      return;
    }
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const res = await fetch(`/api/admin/banners/${encodeURIComponent(banner.id)}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        setError("Could not delete banner.");
        return;
      }
      setMessage("Banner deleted. Shared media asset preserved.");
      await refresh();
    } finally {
      setBusy(false);
    }
  }

  function toDraft(b: HeroBanner): Draft {
    return {
      id: b.id,
      name: b.name,
      heading: b.heading ?? "",
      description: b.description ?? "",
      desktopAssetId: b.desktopAssetId ?? null,
      desktopImageUrl: b.desktopImageUrl,
      mobileAssetId: b.mobileAssetId ?? null,
      mobileImageUrl: b.mobileImageUrl,
      altText: b.altText ?? "",
      ctaLabel: b.ctaLabel ?? "",
      ctaHref: b.ctaHref ?? "",
      sort: b.sort,
      active: Boolean(b.active),
    };
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-body-sm text-on-surface-variant">
          Actual layout aspect ratios — Desktop: ~2.6:1 landscape (<code>min-h 440px, max 560px</code>).
          Mobile: ~3:4 portrait (<code>min-h 480px, max 560px</code>).
        </p>
        <button
          type="button"
          className="btn"
          onClick={() => {
            setEditing({ ...EMPTY, sort: banners.length });
            setError("");
            setMessage("");
          }}
        >
          + Add Banner
        </button>
      </div>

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

      {editing ? (
        <form
          onSubmit={save}
          className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-6"
        >
          <div className="flex items-center justify-between border-b border-outline-variant pb-3">
            <h2 className="font-title text-title-md">
              {editing.id ? "Edit Banner" : "New Banner"}
            </h2>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-line"
                onClick={() => setPreviewBanner(editing)}
              >
                Preview Desktop &amp; Mobile
              </button>
              <button type="button" className="btn-line" onClick={() => setEditing(null)}>
                Cancel
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Internal banner name *</span>
              <input
                className="field"
                required
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Display order</span>
              <input
                type="number"
                min={0}
                className="field"
                value={editing.sort}
                onChange={(e) => setEditing({ ...editing, sort: Number(e.target.value) || 0 })}
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Heading (optional for image-only banner)</span>
              <input
                className="field"
                value={editing.heading}
                onChange={(e) => setEditing({ ...editing, heading: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Image alt text</span>
              <input
                className="field"
                value={editing.altText}
                onChange={(e) => setEditing({ ...editing, altText: e.target.value })}
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
              <span className="font-medium">Supporting description (optional)</span>
              <textarea
                className="field min-h-16"
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
              />
            </label>
            <MediaPickerButton
              label="Desktop image (required to activate)"
              hint="~2.6:1 landscape (440–560px tall)"
              valueUrl={editing.desktopImageUrl}
              onSelect={(asset) =>
                setEditing({ ...editing, desktopAssetId: asset.id, desktopImageUrl: asset.url })
              }
              onClear={() =>
                setEditing({ ...editing, desktopAssetId: null, desktopImageUrl: null, active: false })
              }
            />
            <MediaPickerButton
              label="Mobile image (optional)"
              hint="~3:4 portrait; falls back to desktop"
              valueUrl={editing.mobileImageUrl}
              onSelect={(asset) =>
                setEditing({ ...editing, mobileAssetId: asset.id, mobileImageUrl: asset.url })
              }
              onClear={() =>
                setEditing({ ...editing, mobileAssetId: null, mobileImageUrl: null })
              }
            />
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Button label (optional)</span>
              <input
                className="field"
                value={editing.ctaLabel}
                onChange={(e) => setEditing({ ...editing, ctaLabel: e.target.value })}
                placeholder="e.g. Shop now"
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Button destination (e.g. /shop)</span>
              <input
                className="field"
                value={editing.ctaHref}
                onChange={(e) => setEditing({ ...editing, ctaHref: e.target.value })}
                placeholder="/shop"
              />
            </label>
            <label className="flex items-center gap-2 text-body-sm md:col-span-2">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) => setEditing({ ...editing, active: e.target.checked })}
              />
              <span>Active (visible on homepage hero carousel)</span>
            </label>
          </div>

          <div>
            <button type="submit" disabled={busy} className="btn">
              {busy ? "Saving…" : "Save Banner"}
            </button>
          </div>
        </form>
      ) : null}

      {previewBanner ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-y-auto rounded-md bg-surface-lowest p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-title text-title-md">Banner Preview — {previewBanner.name}</h3>
              <button type="button" onClick={() => setPreviewBanner(null)} className="btn-line">
                Close
              </button>
            </div>
            <div className="mt-4 grid gap-6 lg:grid-cols-[1fr_260px]">
              <div>
                <p className="mb-2 font-mono text-mono-sm text-secondary">DESKTOP (~2.6:1)</p>
                <div className="relative h-64 overflow-hidden rounded border border-outline-variant bg-surface-low">
                  {previewBanner.desktopImageUrl ? (
                    <img
                      src={mediaUrl(previewBanner.desktopImageUrl)}
                      alt={previewBanner.altText || previewBanner.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                  {(previewBanner.heading || previewBanner.description || previewBanner.ctaLabel) && (
                    <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-white/90 via-white/60 to-transparent p-6">
                      {previewBanner.heading ? (
                        <p className="max-w-sm font-headline text-headline-md">{previewBanner.heading}</p>
                      ) : null}
                      {previewBanner.description ? (
                        <p className="mt-2 max-w-sm text-body-sm text-on-surface-variant">
                          {previewBanner.description}
                        </p>
                      ) : null}
                      {previewBanner.ctaLabel ? (
                        <span className="btn mt-4 w-fit">{previewBanner.ctaLabel}</span>
                      ) : null}
                    </div>
                  )}
                </div>
              </div>
              <div>
                <p className="mb-2 font-mono text-mono-sm text-secondary">MOBILE (~3:4)</p>
                <div className="relative h-80 overflow-hidden rounded border border-outline-variant bg-surface-low">
                  {(previewBanner.mobileImageUrl || previewBanner.desktopImageUrl) ? (
                    <img
                      src={mediaUrl(previewBanner.mobileImageUrl || previewBanner.desktopImageUrl)}
                      alt={previewBanner.altText || previewBanner.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}

      {banners.length === 0 ? (
        <div className="rounded-xl border border-dashed border-outline-variant bg-surface-lowest p-8 text-center">
          <p className="font-title text-title-md">No hero banners created yet</p>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            When no banners are active, the hero carousel falls back to eligible active offers with valid images.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-outline-variant bg-surface-lowest">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Banner</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {banners.map((b, idx) => (
                <tr key={b.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {b.desktopImageUrl ? (
                        <img
                          src={mediaUrl(b.desktopImageUrl)}
                          alt={b.altText || b.name}
                          className="h-12 w-20 rounded border border-outline-variant bg-surface-low object-cover"
                        />
                      ) : (
                        <div className="flex h-12 w-20 items-center justify-center rounded border border-dashed border-outline-variant font-mono text-[10px]">
                          No img
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-on-surface">{b.name}</p>
                        <p className="text-mono-sm text-on-surface-variant">
                          {b.heading || "Image-only banner"}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-mono-sm ${
                        b.active
                          ? "bg-primary/10 text-primary"
                          : "bg-surface-low text-on-surface-variant"
                      }`}
                    >
                      {b.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">
                    <div className="inline-flex items-center gap-1">
                      <span>{idx + 1}</span>
                      <button
                        type="button"
                        disabled={idx === 0 || busy}
                        onClick={() => move(idx, -1)}
                        className="rounded border border-outline-variant px-1.5 disabled:opacity-30"
                        aria-label="Move up"
                      >
                        ↑
                      </button>
                      <button
                        type="button"
                        disabled={idx === banners.length - 1 || busy}
                        onClick={() => move(idx, 1)}
                        className="rounded border border-outline-variant px-1.5 disabled:opacity-30"
                        aria-label="Move down"
                      >
                        ↓
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(toDraft(b))}
                        className="text-primary underline"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setPreviewBanner(toDraft(b))}
                        className="text-on-surface-variant underline"
                      >
                        Preview
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleActive(b)}
                        className="text-on-surface-variant underline"
                      >
                        {b.active ? "Deactivate" : "Activate"}
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(b)}
                        className="text-error underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
