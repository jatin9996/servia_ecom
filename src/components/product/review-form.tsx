"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SKIN_TYPES } from "@/lib/catalog";
import { useAuth } from "@/components/auth/auth-context";

export function ReviewForm({ productId }: { productId: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  if (!user) {
    return (
      <div className="h-fit rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <span className="font-mono text-mono-sm text-secondary">SHARE YOUR EXPERIENCE</span>
        <h3 className="mt-2 font-title text-title-lg text-on-surface">Write a review</h3>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          Sign in to review a formula you have used.
        </p>
        <Link href="/login?next=/shop" className="btn mt-5 w-full">
          Sign in to review →
        </Link>
      </div>
    );
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        {[5, 4, 3, 2, 1].map((value) => (
          <option key={value} value={value}>
            {value} star{value > 1 ? "s" : ""}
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
      <button className="btn mt-5 w-full" disabled={pending}>
        {pending ? "Publishing…" : "Publish review"}
      </button>
    </form>
  );
}
