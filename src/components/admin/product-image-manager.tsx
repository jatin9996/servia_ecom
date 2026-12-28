"use client";

import { useEffect, useRef, useState } from "react";
import { mediaUrl } from "@/lib/media";
import { cloudinaryVideoPosterUrl } from "@/lib/cloudinary-url";
import {
  assertBrowserImageFile,
  assertBrowserVideoFile,
  signedDirectImageUpload,
  signedDirectVideoUpload,
} from "@/lib/signed-media-upload";

export type ManagedProductImage = {
  id?: string;
  assetId?: string;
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
  isPrimary?: boolean;
  isPublic?: boolean;
  duration?: number | null;
  posterUrl?: string | null;
};

type AssetMetadata = {
  id: string;
  url: string;
  originalName?: string;
  storageProvider?: "local" | "cloudinary";
  publicId?: string | null;
  resourceType?: string | null;
  format?: string | null;
  width?: number | null;
  height?: number | null;
  bytes?: number | null;
  version?: number | null;
  sha256?: string | null;
  duration?: number | null;
};

function isVideoFile(file: File) {
  const name = file.name.toLowerCase();
  return name.endsWith(".mp4") || name.endsWith(".webm") || file.type.startsWith("video/");
}

async function uploadProductAsset(
  file: File,
  category: string,
): Promise<{ asset: AssetMetadata; duplicate: boolean }> {
  const video = isVideoFile(file);
  if (video) await assertBrowserVideoFile(file);
  else await assertBrowserImageFile(file);

  try {
    const confirmed = video
      ? await signedDirectVideoUpload(file)
      : await signedDirectImageUpload(file);
    if (confirmed.sha256) {
      const dedupeResponse = await fetch("/api/admin/media/products/dedupe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sha256: confirmed.sha256 }),
      });
      const dedupePayload = (await dedupeResponse.json().catch(() => null)) as {
        duplicate?: boolean;
        asset?: AssetMetadata | null;
      } | null;
      if (
        dedupeResponse.ok &&
        dedupePayload?.duplicate &&
        dedupePayload.asset &&
        dedupePayload.asset.publicId &&
        dedupePayload.asset.publicId !== confirmed.publicId
      ) {
        await fetch("/api/media", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ publicId: confirmed.publicId, resourceType: confirmed.resourceType }),
        }).catch(() => undefined);
        return { asset: dedupePayload.asset, duplicate: true };
      }
    }
    return {
      duplicate: false,
      asset: {
        id: confirmed.publicId,
        url: confirmed.secureUrl,
        originalName: confirmed.originalFilename,
        storageProvider: "cloudinary",
        publicId: confirmed.publicId,
        resourceType: confirmed.resourceType,
        format: confirmed.format,
        width: confirmed.width,
        height: confirmed.height,
        bytes: confirmed.bytes,
        version: confirmed.version,
        sha256: confirmed.sha256 ?? null,
        duration: confirmed.duration ?? null,
      },
    };
  } catch (error) {
    const status = (error as Error & { status?: number }).status;
    if (status && status !== 400 && status !== 503) {
      throw error;
    }
    if (!status) {
      throw error;
    }
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("category", category);
  const endpoint = video ? "/api/admin/media/products/video" : "/api/admin/media/products";
  const response = await fetch(endpoint, {
    method: "POST",
    body: formData,
  });
  const payload = (await response.json().catch(() => null)) as {
    error?: string;
    duplicate?: boolean;
    asset?: AssetMetadata;
  } | null;
  if (!response.ok || !payload?.asset) {
    throw new Error(payload?.error ?? (video ? "Could not upload video." : "Could not upload image."));
  }
  return { asset: payload.asset, duplicate: Boolean(payload.duplicate) };
}

function toManagedImage(asset: AssetMetadata, sort: number, alt = ""): ManagedProductImage {
  return {
    assetId: asset.id,
    url: asset.url,
    alt,
    sort,
    ...(asset.storageProvider ? { storageProvider: asset.storageProvider } : {}),
    ...(asset.publicId ? { publicId: asset.publicId } : {}),
    ...(asset.resourceType ? { resourceType: asset.resourceType } : {}),
    ...(asset.format ? { format: asset.format } : {}),
    ...(typeof asset.width === "number" && asset.width > 0 ? { width: asset.width } : {}),
    ...(typeof asset.height === "number" && asset.height > 0 ? { height: asset.height } : {}),
    ...(typeof asset.bytes === "number" && asset.bytes > 0 ? { bytes: asset.bytes } : {}),
    ...(typeof asset.version === "number" && asset.version > 0 ? { version: asset.version } : {}),
    ...(asset.sha256 ? { sha256: asset.sha256 } : {}),
    ...(typeof asset.duration === "number" ? { duration: asset.duration } : {}),
    isPublic: true,
  };
}

const MAX_GALLERY_IMAGES = 20;
const MAX_GALLERY_VIDEOS = 5;
const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp,.avif,image/jpeg,image/png,image/webp,image/avif";
const VIDEO_ACCEPT = ".mp4,.webm,video/mp4,video/webm";
const MEDIA_ACCEPT = `${IMAGE_ACCEPT},${VIDEO_ACCEPT}`;

function isVideoItem(item: { resourceType?: string | null; url?: string }) {
  return (item.resourceType || "").toLowerCase() === "video" || /\.(mp4|webm)(\?|$)/i.test(item.url || "");
}

type LibraryAsset = {
  id: string;
  filename: string;
  originalName: string;
  url: string;
  format: string;
  bytes: number;
  width: number | null;
  height: number | null;
  category: "standalone" | "gallery" | "combo" | "unassigned";
  productLabel: string | null;
  storageProvider?: "local" | "cloudinary";
  publicId?: string | null;
  resourceType?: string | null;
  version?: number | null;
  sha256?: string | null;
};

const LIBRARY_CATEGORY_LABELS: Record<LibraryAsset["category"], string> = {
  standalone: "Standalone",
  gallery: "Gallery",
  combo: "Combo",
  unassigned: "Unassigned",
};

export function ProductImageManager({
  primaryUrl,
  images,
  onChange,
}: {
  primaryUrl: string;
  images: ManagedProductImage[];
  onChange: (next: { imageUrl: string; images: ManagedProductImage[] }) => void;
}) {
  const singleInputRef = useRef<HTMLInputElement | null>(null);
  const multiInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const [replaceTargetIdx, setReplaceTargetIdx] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");
  const [showManualUrl, setShowManualUrl] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [lastFailedFiles, setLastFailedFiles] = useState<File[] | null>(null);
  const [libraryAssets, setLibraryAssets] = useState<LibraryAsset[]>([]);
  const [libraryLoading, setLibraryLoading] = useState(false);
  const [libraryError, setLibraryError] = useState("");
  const [libraryFilter, setLibraryFilter] = useState<
    "all" | LibraryAsset["category"]
  >("all");

  const [maxImages, setMaxImages] = useState(MAX_GALLERY_IMAGES);
  const [maxVideos, setMaxVideos] = useState(MAX_GALLERY_VIDEOS);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  useEffect(() => {
    void fetch("/api/admin/catalog/settings")
      .then((response) => (response.ok ? response.json() : null))
      .then((data: { maxImagesPerProduct?: number; maxVideosPerProduct?: number } | null) => {
        if (!data) return;
        if (data.maxImagesPerProduct) setMaxImages(data.maxImagesPerProduct);
        if (data.maxVideosPerProduct) setMaxVideos(data.maxVideosPerProduct);
      })
      .catch(() => undefined);
  }, []);

  const normalized = images.map((item, idx) => ({ ...item, sort: idx }));
  const imageCount = normalized.filter((item) => !isVideoItem(item)).length;
  const videoCount = normalized.filter((item) => isVideoItem(item)).length;

  function emit(nextImages: ManagedProductImage[], explicitPrimary?: string) {
    const ordered = nextImages.map((item, idx) => ({ ...item, sort: idx }));
    const eligible = (item: ManagedProductImage) =>
      !isVideoItem(item) && item.isPublic !== false;
    const candidate =
      explicitPrimary !== undefined
        ? explicitPrimary
        : ordered.some((item) => item.url === primaryUrl && eligible(item))
          ? primaryUrl
          : ordered.find(eligible)?.url || "";
    const candidateItem = ordered.find((item) => item.url === candidate);
    const nextPrimary =
      candidateItem && !eligible(candidateItem)
        ? ordered.find(eligible)?.url || ""
        : candidate;
    onChange({
      imageUrl: nextPrimary,
      images: ordered.map((item) => ({
        ...item,
        isPrimary: Boolean(nextPrimary) && item.url === nextPrimary,
      })),
    });
  }

  async function uploadSingle(file: File, setAsPrimary: boolean) {
    const video = isVideoFile(file);
    if (video && videoCount >= maxVideos) {
      setError(`Maximum ${maxVideos} videos allowed per product gallery.`);
      return;
    }
    if (!video && imageCount >= maxImages) {
      setError(`Maximum ${maxImages} images allowed per product gallery.`);
      return;
    }
    setUploading(true);
    setError("");
    setLastFailedFiles(null);
    setStatus("Uploading image…");

    try {
      const payload = await uploadProductAsset(
        file,
        setAsPrimary ? "standalone" : "gallery",
      );
      const url = payload.asset.url;
      const exists = normalized.some((item) => item.url === url);
      const entry = toManagedImage(payload.asset, setAsPrimary ? 0 : normalized.length);
      const next = exists
        ? normalized
        : [
            ...(setAsPrimary ? [entry] : []),
            ...normalized,
            ...(setAsPrimary ? [] : [entry]),
          ];
      emit(next, setAsPrimary && !isVideoItem(entry) ? url : undefined);
      setStatus(
        payload.duplicate
          ? "Duplicate media detected — reused existing stored asset."
          : "Media uploaded.",
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Network error while uploading image.");
      setLastFailedFiles([file]);
      setStatus("");
    } finally {
      setUploading(false);
    }
  }

  async function uploadBatch(files: FileList | File[]) {
    const fileArray = Array.from(files);
    const remainingImageSlots = maxImages - imageCount;
    const remainingVideoSlots = maxVideos - videoCount;
    if (remainingImageSlots <= 0 && remainingVideoSlots <= 0) {
      setError(`Gallery is full (${maxImages} images / ${maxVideos} videos).`);
      return;
    }
    const batch: File[] = [];
    let imagesLeft = remainingImageSlots;
    let videosLeft = remainingVideoSlots;
    for (const file of fileArray) {
      if (isVideoFile(file)) {
        if (videosLeft <= 0) continue;
        videosLeft -= 1;
        batch.push(file);
      } else {
        if (imagesLeft <= 0) continue;
        imagesLeft -= 1;
        batch.push(file);
      }
    }
    if (!batch.length) {
      setError(`Gallery is full (${maxImages} images / ${maxVideos} videos).`);
      return;
    }
    setUploading(true);
    setError("");
    setLastFailedFiles(null);
    setStatus(`Uploading ${batch.length} image(s)…`);

    try {
      const seen = new Set(normalized.map((item) => item.url));
      const added: ManagedProductImage[] = [];
      const errors: string[] = [];
      let duplicateCount = 0;
      for (const file of batch) {
        try {
          const entry = await uploadProductAsset(file, "gallery");
          if (entry.duplicate) duplicateCount += 1;
          if (!seen.has(entry.asset.url)) {
            seen.add(entry.asset.url);
            added.push(toManagedImage(entry.asset, normalized.length + added.length));
          }
        } catch (error) {
          errors.push(
            `${file.name}: ${error instanceof Error ? error.message : "Upload failed."}`,
          );
        }
      }
      if (added.length === 0 && errors.length > 0) {
        setError(errors.join("; "));
        setLastFailedFiles(batch);
        setStatus("");
        return;
      }
      emit([...normalized, ...added]);
      setStatus(
        `Added ${added.length} gallery image(s)` +
          (duplicateCount > 0 ? ` (${duplicateCount} duplicate reused)` : "") +
          (fileArray.length > batch.length
            ? ` (limited to ${maxImages} images and ${maxVideos} videos per product)`
            : "") +
          ".",
      );
      if (errors.length > 0) {
        setError(errors.join("; "));
        setLastFailedFiles(batch);
      }
    } catch {
      setError("Network error while uploading gallery images.");
      setLastFailedFiles(batch);
      setStatus("");
    } finally {
      setUploading(false);
    }
  }

  async function openLibraryPicker() {
    const nextOpen = !pickerOpen;
    setPickerOpen(nextOpen);
    if (!nextOpen) return;
    setLibraryLoading(true);
    setLibraryError("");
    try {
      const response = await fetch("/api/admin/media/products", {
        cache: "no-store",
      });
      const payload = (await response.json().catch(() => null)) as {
        error?: string;
        assets?: LibraryAsset[];
      } | null;
      if (!response.ok || !Array.isArray(payload?.assets)) {
        setLibraryError(payload?.error ?? "Could not load media library.");
        return;
      }
      setLibraryAssets(payload.assets);
    } catch {
      setLibraryError("Network error while loading media library.");
    } finally {
      setLibraryLoading(false);
    }
  }

  function addFromLibrary(asset: LibraryAsset, setAsPrimary = false) {
    setError("");
    if (normalized.some((item) => item.url === asset.url)) {
      if (setAsPrimary) {
        emit(normalized, asset.url);
        setStatus(`Set "${asset.originalName}" as primary image.`);
      } else {
        setStatus(`"${asset.originalName}" is already in this product gallery.`);
      }
      return;
    }
    const video = isVideoItem(asset);
    if (video && videoCount >= maxVideos) {
      setError(`Maximum ${maxVideos} videos allowed per product gallery.`);
      return;
    }
    if (!video && imageCount >= maxImages) {
      setError(`Maximum ${maxImages} images allowed per product gallery.`);
      return;
    }
    const entry = toManagedImage(
      asset,
      setAsPrimary ? 0 : normalized.length,
      asset.productLabel ?? "",
    );
    const next = setAsPrimary ? [entry, ...normalized] : [...normalized, entry];
    emit(next, setAsPrimary ? asset.url : undefined);
    setStatus(
      setAsPrimary
        ? `Added "${asset.originalName}" from media library as primary.`
        : `Added "${asset.originalName}" from media library.`,
    );
  }

  async function replaceAt(index: number, file: File) {
    const target = normalized[index];
    if (!target) return;
    setUploading(true);
    setError("");
    setStatus("Uploading replacement image…");

    try {
      const payload = await uploadProductAsset(
        file,
        primaryUrl === target.url ? "standalone" : "gallery",
      );
      const nextUrl = payload.asset.url;
      if (
        nextUrl !== target.url &&
        normalized.some((item, idx) => idx !== index && item.url === nextUrl)
      ) {
        setError("That image is already assigned to another slot in this gallery.");
        setStatus("");
        return;
      }
      const next = normalized.map((item, idx) =>
        idx === index
          ? toManagedImage(payload.asset!, idx, item.alt ?? "")
          : item,
      );
      const nextPrimary = primaryUrl === target.url ? nextUrl : primaryUrl;
      emit(next, nextPrimary);
      setStatus(
        payload.duplicate
          ? "Image slot updated using existing matching asset (original preserved in library)."
          : "Image slot updated with new upload (original preserved in library).",
      );
    } catch (error) {
      setError(error instanceof Error ? error.message : "Network error while replacing image.");
      setStatus("");
    } finally {
      setUploading(false);
      setReplaceTargetIdx(null);
    }
  }

  function move(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= normalized.length) return;
    const next = [...normalized];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    emit(next);
  }

  function reorder(from: number, to: number) {
    if (from === to || from < 0 || to < 0 || from >= normalized.length || to >= normalized.length) {
      return;
    }
    const next = [...normalized];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    emit(next);
  }

  function removeAt(index: number) {
    const target = normalized[index];
    if (
      typeof window !== "undefined" &&
      !window.confirm("Remove this image from the product gallery? The underlying asset remains safe in the media library.")
    ) {
      return;
    }
    const next = normalized.filter((_, idx) => idx !== index);
    emit(next, primaryUrl === target?.url ? undefined : primaryUrl);
  }

  const remainingImages = Math.max(0, maxImages - imageCount);
  const remainingVideos = Math.max(0, maxVideos - videoCount);

  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        dragActive
          ? "border-2 border-dashed border-primary bg-primary/5"
          : "border-outline-variant bg-surface-low"
      }`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragActive(true);
      }}
      onDragLeave={() => setDragActive(false)}
      onDrop={(event) => {
        event.preventDefault();
        setDragActive(false);
        if (event.dataTransfer.files?.length) {
          void uploadBatch(event.dataTransfer.files);
        }
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="label !mb-0">
            Product Media ({imageCount}/{maxImages} photos · {videoCount}/{maxVideos} videos)
          </p>
          <p className="mt-1 font-body text-label-sm text-on-surface-variant">
            Photos: JPG, PNG, WebP (up to 5 MB) · Videos: MP4, WebM (up to 20 MB).
            Remaining slots: {remainingImages} photos, {remainingVideos} videos. Cover photo must stay visible to shoppers.
          </p>
        </div>
        <button
          type="button"
          className="font-label text-label-sm text-primary underline"
          onClick={() => setShowManualUrl((v) => !v)}
        >
          {showManualUrl ? "Hide manual URL" : "Advanced URL"}
        </button>
      </div>
      {lastFailedFiles?.length ? (
        <div className="mt-2 flex items-center gap-2">
          <button
            type="button"
            disabled={uploading}
            onClick={() => void uploadBatch(lastFailedFiles)}
            className="rounded border border-error/50 bg-surface-lowest px-2.5 py-1 font-label text-[11px] text-error hover:bg-error/5 disabled:opacity-50"
          >
            Retry failed upload
          </button>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap gap-2">
        <input
          ref={singleInputRef}
          type="file"
          accept={IMAGE_ACCEPT}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void uploadSingle(file, true);
            event.target.value = "";
          }}
        />
        <input
          ref={multiInputRef}
          type="file"
          multiple
          accept={IMAGE_ACCEPT}
          className="hidden"
          onChange={(event) => {
            if (event.target.files?.length) void uploadBatch(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={videoInputRef}
          type="file"
          multiple
          accept={VIDEO_ACCEPT}
          className="hidden"
          onChange={(event) => {
            if (event.target.files?.length) void uploadBatch(event.target.files);
            event.target.value = "";
          }}
        />
        <input
          ref={replaceInputRef}
          type="file"
          accept={MEDIA_ACCEPT}
          className="hidden"
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file && replaceTargetIdx !== null) {
              void replaceAt(replaceTargetIdx, file);
            }
            event.target.value = "";
          }}
        />
        <button
          type="button"
          disabled={uploading}
          className="btn"
          onClick={() => singleInputRef.current?.click()}
        >
          Upload Cover Photo
        </button>
        <button
          type="button"
          disabled={uploading || remainingImages === 0}
          className="rounded-full border border-outline-variant bg-surface-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary disabled:opacity-50"
          onClick={() => multiInputRef.current?.click()}
        >
          Add Photos
        </button>
        <button
          type="button"
          disabled={uploading || remainingVideos === 0}
          className="rounded-full border border-outline-variant bg-surface-lowest px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary disabled:opacity-50"
          onClick={() => videoInputRef.current?.click()}
        >
          Add Videos
        </button>
        <button
          type="button"
          disabled={uploading}
          className="rounded-full border border-primary/50 bg-surface-lowest px-4 py-2 font-label text-label-sm text-primary hover:bg-primary/5 disabled:opacity-50"
          onClick={() => void openLibraryPicker()}
        >
          {pickerOpen ? "Close Media Library" : "Media Library"}
        </button>
      </div>

      {pickerOpen ? (
        <div className="mt-4 rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="font-label text-label-sm font-semibold text-on-surface">
                Select existing media assets
              </p>
              <p className="font-body text-[12px] text-on-surface-variant">
                Selecting an asset links it to this product without duplicating the stored file.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(["all", "standalone", "gallery", "combo", "unassigned"] as const).map(
                (key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setLibraryFilter(key)}
                    className={`rounded-full border px-2.5 py-1 font-label text-[11px] capitalize ${
                      libraryFilter === key
                        ? "border-primary bg-primary text-primary-on"
                        : "border-outline-variant text-on-surface-variant hover:border-primary"
                    }`}
                  >
                    {key}
                  </button>
                ),
              )}
            </div>
          </div>

          {libraryLoading ? (
            <p className="mt-4 text-center font-body text-label-sm text-on-surface-variant">
              Loading media library…
            </p>
          ) : libraryError ? (
            <p className="mt-4 text-center font-body text-label-sm text-error">
              {libraryError}
            </p>
          ) : (
            (() => {
              const filtered =
                libraryFilter === "all"
                  ? libraryAssets
                  : libraryAssets.filter((a) => a.category === libraryFilter);
              if (filtered.length === 0) {
                return (
                  <p className="mt-4 text-center font-body text-label-sm text-on-surface-variant">
                    No media assets found in this category.
                  </p>
                );
              }
              return (
                <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  {filtered.map((asset) => {
                    const alreadyAdded = normalized.some(
                      (item) => item.url === asset.url,
                    );
                    const isPrimary = primaryUrl === asset.url;
                    return (
                      <div
                        key={asset.id}
                        className={`overflow-hidden rounded-lg border bg-surface-low ${
                          alreadyAdded
                            ? "border-primary/70"
                            : "border-outline-variant"
                        }`}
                      >
                        <div className="relative aspect-square bg-surface-lowest">
                          {/* Admin picker preview */}
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={mediaUrl(asset.url)}
                            alt={asset.productLabel || asset.originalName}
                            className="h-full w-full object-contain p-2"
                          />
                          <span className="absolute left-2 top-2 rounded-full bg-surface-high/90 px-2 py-0.5 font-mono text-[10px] font-medium text-on-surface">
                            {LIBRARY_CATEGORY_LABELS[asset.category]}
                          </span>
                          {alreadyAdded ? (
                            <span className="absolute right-2 top-2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-on">
                              {isPrimary ? "Primary" : "Added"}
                            </span>
                          ) : null}
                        </div>
                        <div className="space-y-1.5 p-2.5">
                          <p
                            className="truncate font-label text-xs font-medium text-on-surface"
                            title={asset.originalName}
                          >
                            {asset.originalName}
                          </p>
                          <p className="font-mono text-[10px] text-on-surface-variant">
                            {asset.format}
                            {asset.width && asset.height
                              ? ` · ${asset.width}×${asset.height}`
                              : ""}
                            {` · ${Math.max(1, Math.round(asset.bytes / 1024))} KB`}
                          </p>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            <button
                              type="button"
                              disabled={alreadyAdded}
                              className="rounded border border-outline-variant bg-surface-lowest px-2 py-1 font-label text-[11px] hover:border-primary disabled:opacity-45"
                              onClick={() => addFromLibrary(asset, false)}
                            >
                              {alreadyAdded ? "Already added" : "Add to gallery"}
                            </button>
                            {!isPrimary ? (
                              <button
                                type="button"
                                className="rounded border border-primary/50 bg-surface-lowest px-2 py-1 font-label text-[11px] text-primary hover:bg-primary/5"
                                onClick={() => addFromLibrary(asset, true)}
                              >
                                {alreadyAdded ? "Make primary" : "Use as primary"}
                              </button>
                            ) : null}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              );
            })()
          )}
        </div>
      ) : null}

      {status ? (
        <p className="mt-3 font-body text-label-sm text-primary">{status}</p>
      ) : null}
      {error ? (
        <p className="mt-2 font-body text-label-sm text-error">{error}</p>
      ) : null}

      {normalized.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {normalized.map((item, idx) => {
            const isPrimary = primaryUrl === item.url || (!primaryUrl && idx === 0);
            return (
              <div
                key={`${item.url}-${idx}`}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  event.stopPropagation();
                  if (dragIndex !== null) reorder(dragIndex, idx);
                  setDragIndex(null);
                }}
                className={`overflow-hidden rounded-lg border bg-surface-lowest ${
                  isPrimary ? "border-2 border-primary" : "border-outline-variant"
                }`}
              >
                <div className="relative aspect-square bg-surface-low">
                  {isVideoItem(item) ? (
                    <video
                      className="h-full w-full object-contain p-2"
                      controls
                      playsInline
                      preload="metadata"
                      poster={mediaUrl(item.posterUrl) || cloudinaryVideoPosterUrl(item.url) || undefined}
                    >
                      <source src={mediaUrl(item.url)} />
                    </video>
                  ) : (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={mediaUrl(item.url)}
                      alt={item.alt || `Product image ${idx + 1}`}
                      className="h-full w-full object-contain p-2"
                    />
                  )}
                  {isPrimary ? (
                    <span className="absolute left-2 top-2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-primary-on">
                      Primary
                    </span>
                  ) : null}
                  {item.isPublic === false ? (
                    <span className="absolute right-2 top-2 rounded-full border border-error/40 bg-surface-lowest/95 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-error">
                      Hidden
                    </span>
                  ) : null}
                </div>
                <div className="space-y-2 p-2.5">
                  <input
                    className="field !py-1 text-xs"
                    placeholder="Accessible alt text"
                    value={item.alt ?? ""}
                    onChange={(event) => {
                      const next = normalized.map((row, rowIdx) =>
                        rowIdx === idx ? { ...row, alt: event.target.value } : row,
                      );
                      emit(next);
                    }}
                  />
                  <p className="font-mono text-[10px] text-on-surface-variant">
                    {isVideoItem(item) ? "Video" : "Photo"}
                    {item.width && item.height ? ` · ${item.width}×${item.height}` : ""}
                    {item.bytes ? ` · ${Math.max(1, Math.round(item.bytes / 1024))} KB` : ""}
                    {typeof item.duration === "number" ? ` · ${item.duration.toFixed(1)}s` : ""}
                  </p>
                  {isVideoItem(item) ? (
                    <input
                      className="field !py-1 text-xs"
                      placeholder="Custom poster image URL"
                      value={item.posterUrl ?? ""}
                      onChange={(event) => {
                        const next = normalized.map((row, rowIdx) =>
                          rowIdx === idx ? { ...row, posterUrl: event.target.value } : row,
                        );
                        emit(next);
                      }}
                    />
                  ) : null}
                  <div className="flex flex-wrap gap-1.5">
                    {!isPrimary && !isVideoItem(item) && item.isPublic !== false ? (
                      <button
                        type="button"
                        className="rounded border border-outline-variant px-2 py-1 font-label text-[11px] hover:border-primary"
                        onClick={() => emit(normalized, item.url)}
                      >
                        Set primary
                      </button>
                    ) : null}
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`Move media item ${idx + 1} up`}
                      className="rounded border border-outline-variant px-2 py-1 font-label text-[11px] disabled:opacity-40"
                      onClick={() => move(idx, -1)}
                    >
                      ↑
                    </button>
                    <button
                      type="button"
                      disabled={idx === normalized.length - 1}
                      aria-label={`Move media item ${idx + 1} down`}
                      className="rounded border border-outline-variant px-2 py-1 font-label text-[11px] disabled:opacity-40"
                      onClick={() => move(idx, 1)}
                    >
                      ↓
                    </button>
                    <button
                      type="button"
                      disabled={uploading}
                      className="rounded border border-outline-variant px-2 py-1 font-label text-[11px] hover:border-primary"
                      onClick={() => {
                        setReplaceTargetIdx(idx);
                        replaceInputRef.current?.click();
                      }}
                    >
                      Replace
                    </button>
                    <button
                      type="button"
                      className="rounded border border-outline-variant px-2 py-1 font-label text-[11px]"
                      onClick={() => {
                        const next = normalized.map((row, rowIdx) =>
                          rowIdx === idx ? { ...row, isPublic: row.isPublic === false } : row,
                        );
                        emit(next);
                      }}
                    >
                      {item.isPublic === false ? "Show" : "Hide"}
                    </button>
                    <button
                      type="button"
                      className="rounded border border-error/40 px-2 py-1 font-label text-[11px] text-error"
                      onClick={() => removeAt(idx)}
                    >
                      Remove from product
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-dashed border-outline-variant bg-surface-lowest px-3 py-5 text-center font-body text-label-sm text-on-surface-variant">
          No images uploaded yet. Storefront cards will display the placeholder illustration until
          an image is uploaded.
        </p>
      )}

      {showManualUrl ? (
        <div className="mt-3">
          <label className="label">Primary Image URL (optional)</label>
          <input
            className="field"
            value={primaryUrl}
            onChange={(event) => {
              const url = event.target.value;
              emit(normalized, url);
            }}
            placeholder="/uploads/products/… or https://…"
          />
        </div>
      ) : null}
    </div>
  );
}
