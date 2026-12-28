"use client";

import { useState } from "react";
import { mediaUrl } from "@/lib/media";

export type PickedMediaAsset = {
  id: string;
  url: string;
  originalName?: string;
  filename?: string;
  category?: string;
  resourceType?: string;
};

export function MediaPickerButton({
  label,
  hint,
  valueUrl,
  onSelect,
  onClear,
}: {
  label: string;
  hint?: string;
  valueUrl: string | null;
  onSelect: (asset: PickedMediaAsset) => void;
  onClear?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [assets, setAssets] = useState<PickedMediaAsset[]>([]);
  const [error, setError] = useState("");

  async function openModal() {
    setOpen(true);
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/media/products", { cache: "no-store" });
      const json = (await res.json().catch(() => null)) as {
        assets?: PickedMediaAsset[];
      } | null;
      if (!res.ok || !Array.isArray(json?.assets)) {
        setError("Could not load media library.");
        return;
      }
      setAssets(json.assets.filter((a) => a.resourceType !== "video"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-body-sm font-medium text-on-surface">{label}</span>
        {hint ? (
          <span className="font-mono text-[11px] text-on-surface-variant">{hint}</span>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded border border-outline-variant bg-surface-low p-3">
        {valueUrl ? (
          <img
            src={mediaUrl(valueUrl)}
            alt={label}
            className="h-16 w-24 rounded border border-outline-variant bg-surface-lowest object-contain p-1"
          />
        ) : (
          <div className="flex h-16 w-24 items-center justify-center rounded border border-dashed border-outline-variant bg-surface-lowest font-mono text-[10px] text-on-surface-variant">
            No image
          </div>
        )}
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={openModal} className="btn-line">
            {valueUrl ? "Change image" : "Select from library"}
          </button>
          {valueUrl && onClear ? (
            <button
              type="button"
              onClick={onClear}
              className="rounded border border-outline-variant px-3 py-1.5 font-label text-label-sm text-error hover:border-error"
            >
              Clear
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[85vh] w-full max-w-4xl overflow-y-auto rounded-md border border-outline-variant bg-surface-lowest p-5">
            <div className="flex items-center justify-between border-b border-outline-variant pb-3">
              <h3 className="font-title text-title-md">Choose existing image</h3>
              <button type="button" onClick={() => setOpen(false)} className="btn-line">
                Close
              </button>
            </div>
            {error ? <p className="mt-3 text-body-sm text-error">{error}</p> : null}
            {loading ? (
              <p className="py-8 text-center text-body-sm text-on-surface-variant">Loading…</p>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-3 md:grid-cols-4">
                {assets.map((asset) => {
                  const active = valueUrl === asset.url;
                  return (
                    <button
                      type="button"
                      key={asset.id}
                      onClick={() => {
                        onSelect(asset);
                        setOpen(false);
                      }}
                      className={`flex flex-col gap-2 rounded border p-2 text-left transition-colors ${
                        active
                          ? "border-primary bg-primary/10"
                          : "border-outline-variant hover:border-primary"
                      }`}
                    >
                      <div className="aspect-square overflow-hidden rounded bg-surface-low">
                        <img
                          src={mediaUrl(asset.url)}
                          alt={asset.originalName || asset.filename || "Asset"}
                          className="h-full w-full object-contain p-1"
                        />
                      </div>
                      <span className="truncate font-mono text-[11px]">
                        {asset.originalName || asset.filename}
                      </span>
                      <span className="font-mono text-[10px] text-on-surface-variant">
                        {asset.category || "library"} {active ? "· Selected" : ""}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
