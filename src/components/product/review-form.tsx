"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SKIN_TYPES } from "@/lib/catalog";
import { useAuth } from "@/components/auth/auth-context";
import { mediaUrl } from "@/lib/media";

const RATING_OPTIONS = [
  { value: 5, label: "5 — Excellent" },
  { value: 4, label: "4 — Good" },
  { value: 3, label: "3 — Average" },
  { value: 2, label: "2 — Fair" },
  { value: 1, label: "1 — Poor" },
] as const;

export function ReviewForm({ productId }: { productId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);
  const [photos, setPhotos] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  if (!user) {
    return (
      <div className="h-fit rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <span className="font-mono text-mono-sm text-secondary">SHARE YOUR EXPERIENCE</span>
        <h3 className="mt-2 font-title text-title-lg text-on-surface">Write a review</h3>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          Sign in to review a formula you have used. A photo is required with every
          rating.
        </p>
        <Link href="/login?next=/shop" className="btn mt-5 w-full">
          Sign in to review →
        </Link>
      </div>
    );
  }

  async function onUpload(files: FileList | null) {
    if (!files?.length) return;
    setUploading(true);
    setMessage("");
    setIsError(false);
    const next = [...photos];
    for (const file of Array.from(files).slice(0, 5 - next.length)) {
      const body = new FormData();
      body.append("file", file);
      const response = await fetch("/api/uploads/review-photo", {
        method: "POST",
        body,
      });
      const data = (await response.json()) as { url?: string; error?: string };
      if (!response.ok || !data.url) {
        setIsError(true);
        setMessage(data.error ?? "Could not upload that photo.");
        setUploading(false);
        return;
      }
      next.push(data.url);
    }
    setPhotos(next);
    setUploading(false);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (photos.length < 1) {
      setIsError(true);
      setMessage("Add at least one photo of the product or your results.");
      return;
    }
    setPending(true);
    setMessage("");
    setIsError(false);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId,
        rating: Number(form.get("rating")),
        title: form.get("title"),
        body: form.get("body"),
        skinType: form.get("skinType"),
        ageRange: form.get("ageRange"),
        concern: form.get("concern"),
        photos,
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setIsError(true);
      setMessage(data.error ?? "Could not publish that note.");
      return;
    }
    setMessage("Published. Thank you for sharing your notes.");
    setPhotos([]);
    event.currentTarget.reset();
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="h-fit rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
    >
      <span className="font-mono text-mono-sm text-secondary">SHARE YOUR EXPERIENCE</span>
      <h3 className="mt-2 font-title text-title-lg text-on-surface">Write a review</h3>
      <label className="label mt-4">Rating</label>
      <select name="rating" className="field" defaultValue="5">
        {RATING_OPTIONS.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <label className="label mt-4">Headline</label>
      <input
        name="title"
        required
        className="field"
        maxLength={80}
        placeholder="Summarize your experience"
      />
      <label className="label mt-4">Your review</label>
      <textarea
        name="body"
        required
        className="field min-h-28"
        maxLength={800}
        placeholder="How did it feel in your routine?"
      />
      <div className="mt-4">
        <label className="label">
          Photos <span className="text-error">*</span>
        </label>
        <p className="mb-2 font-label text-label-sm text-on-surface-variant">
          Upload 1–5 clear photos. JPG, PNG, or WebP up to 4&nbsp;MB each.
        </p>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          disabled={uploading || photos.length >= 5}
          onChange={(event) => {
            void onUpload(event.target.files);
            event.target.value = "";
          }}
          className="block w-full font-label text-label-sm text-on-surface file:mr-3 file:rounded-full file:border file:border-outline-variant file:bg-surface-low file:px-3 file:py-1.5 file:font-label file:text-label-sm"
        />
        {photos.length > 0 ? (
          <div className="mt-3 flex flex-wrap gap-2">
            {photos.map((photo) => (
              <div key={photo} className="relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={mediaUrl(photo)}
                  alt="Review upload preview"
                  className="h-16 w-16 rounded-lg border border-outline-variant object-cover"
                />
                <button
                  type="button"
                  className="absolute -right-1.5 -top-1.5 grid h-5 w-5 place-items-center rounded-full bg-on-surface text-[10px] text-surface-lowest"
                  aria-label="Remove photo"
                  onClick={() =>
                    setPhotos((current) => current.filter((item) => item !== photo))
                  }
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        ) : null}
        {uploading ? (
          <p className="mt-2 font-label text-label-sm text-on-surface-variant">
            Uploading photo…
          </p>
        ) : null}
      </div>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="label">Skin type</label>
          <select name="skinType" className="field">
            {SKIN_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Age range</label>
          <select name="ageRange" className="field">
            {["18–24", "25–34", "35–44", "45+"].map((range) => (
              <option key={range}>{range}</option>
            ))}
          </select>
        </div>
      </div>
      <label className="label mt-4">Concern</label>
      <input
        name="concern"
        required
        className="field"
        placeholder="Pigmentation, acne, barrier…"
      />
      {message ? (
        <p
          className={`mt-3 font-label text-label-sm ${
            isError ? "text-error" : "text-success"
          }`}
        >
          {message}
        </p>
      ) : null}
      <button className="btn mt-5 w-full" disabled={pending || uploading}>
        {pending ? "Publishing…" : "Publish review"}
      </button>
    </form>
  );
}
