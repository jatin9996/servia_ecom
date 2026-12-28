"use client";

import { useRef, useState } from "react";
import { mediaUrl } from "@/lib/media";

type StoredAsset = {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  sha256: string;
  category: "standalone" | "gallery" | "combo" | "unassigned";
  productLabel: string | null;
  notes: string | null;
  createdAt: string;
};

type DuplicateEntry = {
  originalName: string;
  duplicateOfFilename: string;
  sha256: string;
  reason: string;
  recordedAt: string;
};

type MediaLibraryData = {
  storageProvider: string;
  publicBase: string;
  assets: StoredAsset[];
  duplicatesSkipped: DuplicateEntry[];
  summary: {
    total: number;
    standalone: number;
    gallery: number;
    combo: number;
    unassigned: number;
    duplicatesSkipped: number;
  };
};

const CATEGORY_LABELS: Record<StoredAsset["category"], string> = {
  standalone: "Standalone product",
  gallery: "Gallery",
  combo: "Combination / Unassigned",
  unassigned: "Unassigned",
};

function formatKb(bytes: number) {
  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function AdminMediaLibraryClient({
  initial,
}: {
  initial: MediaLibraryData;
}) {
  const [data, setData] = useState<MediaLibraryData>(initial);
  const [category, setCategory] = useState<StoredAsset["category"]>("unassigned");
  const [label, setLabel] = useState("");
  const [filter, setFilter] = useState<"all" | StoredAsset["category"]>("all");
  const [pending, setPending] = useState(false);
  const [replaceId, setReplaceId] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const uploadRef = useRef<HTMLInputElement | null>(null);
  const replaceRef = useRef<HTMLInputElement | null>(null);

  async function refresh() {
    const res = await fetch("/api/admin/media/products", { cache: "no-store" });
    const json = (await res.json().catch(() => null)) as
      | (MediaLibraryData & { error?: string; message?: string })
      | null;
    if (!res.ok || !json?.storageProvider) {
      setError(json?.error || json?.message || "Could not refresh the media library.");
      return;
    }
    setError("");
    setData(json);
  }

  async function handleUpload(files: FileList) {
    setPending(true);
    setError("");
    setStatus("Uploading…");
    try {
      if (files.length === 1) {
        const fd = new FormData();
        fd.append("file", files[0]);
        fd.append("category", category);
        if (label.trim()) fd.append("productLabel", label.trim());
        const res = await fetch("/api/admin/media/products", { method: "POST", body: fd });
        const json = (await res.json().catch(() => null)) as {
          error?: string;
          duplicate?: boolean;
          message?: string;
        } | null;
        if (!res.ok) {
          setError(json?.error ?? "Upload failed.");
          setStatus("");
          return;
        }
        setStatus(json?.message ?? "Image uploaded.");
      } else {
        const fd = new FormData();
        Array.from(files).forEach((f) => fd.append("files", f));
        fd.append("category", category);
        if (label.trim()) fd.append("productLabel", label.trim());
        const res = await fetch("/api/admin/media/products/batch", {
          method: "POST",
          body: fd,
        });
        const json = (await res.json().catch(() => null)) as {
          error?: string;
          uploaded?: Array<{ duplicate: boolean }>;
          errors?: Array<{ fileName: string; error: string }>;
        } | null;
        if (!res.ok) {
          setError(json?.error ?? "Batch upload failed.");
          setStatus("");
          return;
        }
        const dups = (json?.uploaded ?? []).filter((x) => x.duplicate).length;
        setStatus(
          `Processed ${files.length} file(s)` + (dups ? ` (${dups} duplicate skipped)` : "") + ".",
        );
        if (json?.errors?.length) {
          setError(json.errors.map((e) => `${e.fileName}: ${e.error}`).join("; "));
        }
      }
      setLabel("");
      await refresh();
    } catch {
      setError("Network error while uploading.");
      setStatus("");
    } finally {
      setPending(false);
    }
  }

  async function handleReplace(id: string, file: File) {
    setPending(true);
    setError("");
    setStatus("Replacing image…");
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch(`/api/admin/media/products/${encodeURIComponent(id)}`, {
        method: "PUT",
        body: fd,
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error ?? "Could not replace image.");
        setStatus("");
        return;
      }
      setStatus("Image replaced.");
      await refresh();
    } catch {
      setError("Network error while replacing image.");
      setStatus("");
    } finally {
      setPending(false);
      setReplaceId(null);
    }
  }

  async function handleDelete(id: string, name: string) {
    const providerNote =
      data.storageProvider === "cloudinary"
        ? "This permanently deletes the file from Cloudinary and removes it from the media library."
        : "This permanently deletes the file from storage and removes it from the media library.";
    if (
      !window.confirm(
        `Permanently delete "${name}"?\n\n${providerNote}\nAssets currently referenced by products, bundles, banners, offers, or homepage sections cannot be deleted.`,
      )
    ) {
      return;
    }
    setPending(true);
    setError("");
    setStatus("");
    try {
      const res = await fetch(`/api/admin/media/products/${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error ?? "Could not delete image.");
        return;
      }
      setStatus("Image deleted.");
      await refresh();
    } catch {
      setError("Network error while deleting image.");
    } finally {
      setPending(false);
    }
  }

  const visible =
    filter === "all"
      ? data.assets
      : data.assets.filter((asset) => asset.category === filter);

  return (
    <div className="flex flex-col gap-6">
      {/* Summary */}
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {[
          ["Total unique assets", data.summary.total],
          ["Standalone", data.summary.standalone],
          ["Combination / Unassigned", data.summary.combo],
          ["Gallery", data.summary.gallery],
          ["Duplicates skipped", data.summary.duplicatesSkipped],
        ].map(([title, value]) => (
          <div
            key={String(title)}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
            <p className="font-label text-label-sm text-on-surface-variant">{title}</p>
            <p className="mt-1 font-headline text-headline-md text-on-surface">{value}</p>
          </div>
        ))}
      </div>

      {/* Storage & usage notice */}
      <section className="rounded-xl border border-secondary/40 bg-surface-low p-4 font-body text-body-md text-on-surface">
        <strong>Removing vs. deleting:</strong> Removing an image inside a product, bundle,
        banner, offer, or homepage section only detaches it there and keeps the shared file safe.
        Deleting an asset here permanently removes the unreferenced file from{" "}
        <code>{data.storageProvider}</code>.
      </section>

      {/* Upload panel */}
      <section className="rounded-xl border border-outline-variant bg-surface-lowest p-5">
        <h2 className="font-title text-title-md text-on-surface">Upload product image(s)</h2>
        <p className="mt-1 font-body text-label-sm text-on-surface-variant">
          Storage adapter: <code>{data.storageProvider}</code> · Public base:{" "}
          <code>{data.publicBase}</code> · JPG, PNG, or WebP up to 5 MB each.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <select
            className="field"
            value={category}
            onChange={(event) =>
              setCategory(event.target.value as StoredAsset["category"])
            }
          >
            <option value="standalone">Standalone product</option>
            <option value="gallery">Gallery</option>
            <option value="combo">Combination / Unassigned</option>
            <option value="unassigned">Unassigned</option>
          </select>
          <input
            className="field"
            placeholder="Optional label (e.g., SERAGLO Facewash 100 mL)"
            value={label}
            onChange={(event) => setLabel(event.target.value)}
          />
          <div>
            <input
              ref={uploadRef}
              type="file"
              multiple
              accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(event) => {
                if (event.target.files?.length) void handleUpload(event.target.files);
                event.target.value = "";
              }}
            />
            <input
              ref={replaceRef}
              type="file"
              accept=".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif"
              className="hidden"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file && replaceId) void handleReplace(replaceId, file);
                event.target.value = "";
              }}
            />
            <button
              type="button"
              disabled={pending}
              className="btn w-full"
              onClick={() => uploadRef.current?.click()}
            >
              {pending ? "Working…" : "Choose image(s) to upload"}
            </button>
          </div>
        </div>
        {status ? <p className="mt-3 font-body text-label-sm text-primary">{status}</p> : null}
        {error ? <p className="mt-2 font-body text-label-sm text-error">{error}</p> : null}
      </section>

      {/* Filter pills */}
      <div className="flex flex-wrap gap-2">
        {(["all", "standalone", "combo", "gallery", "unassigned"] as const).map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full border px-3 py-1 font-label text-label-sm ${
              filter === key
                ? "border-primary bg-primary text-primary-on"
                : "border-outline-variant text-on-surface-variant hover:border-primary"
            }`}
          >
            {key === "all" ? "All assets" : CATEGORY_LABELS[key]}
          </button>
        ))}
      </div>

      {/* Asset grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((asset) => (
          <article
            key={asset.id}
            className="flex flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest"
          >
            <div className="relative aspect-square bg-surface-low">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={mediaUrl(asset.url)}
                alt={asset.productLabel || asset.originalName}
                className="h-full w-full object-contain p-3"
              />
              <span className="absolute left-2.5 top-2.5 rounded-full bg-surface-lowest/95 px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary shadow-sm">
                {CATEGORY_LABELS[asset.category]}
              </span>
            </div>
            <div className="flex flex-1 flex-col gap-2 p-4">
              <h3 className="font-title text-title-md text-on-surface">
                {asset.productLabel || asset.originalName}
              </h3>
              <p className="font-mono text-label-sm text-on-surface-variant">
                {asset.format} · {asset.width ?? "?"}×{asset.height ?? "?"} ·{" "}
                {formatKb(asset.bytes)}
              </p>
              <p className="truncate font-mono text-[11px] text-on-surface-variant">
                {asset.filename}
              </p>
              {asset.notes ? (
                <p className="font-body text-label-sm text-on-surface-variant">
                  {asset.notes}
                </p>
              ) : null}
              <div className="mt-auto flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  disabled={pending}
                  className="rounded-full border border-outline-variant px-3 py-1 font-label text-label-sm hover:border-primary"
                  onClick={() => {
                    setReplaceId(asset.id);
                    replaceRef.current?.click();
                  }}
                >
                  Replace
                </button>
                <button
                  type="button"
                  disabled={pending}
                  className="rounded-full border border-error/40 px-3 py-1 font-label text-label-sm text-error"
                  onClick={() => void handleDelete(asset.id, asset.originalName)}
                >
                  Delete
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>

      {/* Skipped duplicates */}
      {data.duplicatesSkipped.length > 0 ? (
        <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <h2 className="font-title text-title-md text-on-surface">
            Skipped duplicates ({data.duplicatesSkipped.length})
          </h2>
          <ul className="mt-2 space-y-1 font-body text-label-sm text-on-surface-variant">
            {data.duplicatesSkipped.map((dup, idx) => (
              <li key={`${dup.sha256}-${idx}`}>
                <code>{dup.originalName}</code> → duplicate of{" "}
                <code>{dup.duplicateOfFilename}</code> ({dup.sha256.slice(0, 12)}…)
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
