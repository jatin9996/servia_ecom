"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { CmsFaqItem, CmsPageAdmin } from "@/lib/types";

export function CmsPageEditor({ page }: { page: CmsPageAdmin }) {
  const router = useRouter();
  const isFaq = page.slug === "faq";

  const [title, setTitle] = useState(page.draftTitle ?? page.title);
  const [body, setBody] = useState(page.draftBody ?? page.body);
  const [faqItems, setFaqItems] = useState<CmsFaqItem[]>(
    page.draftFaqItems ?? page.faqItems ?? [],
  );
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function saveDraft() {
    if (saving || publishing) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch(`/api/admin/pages/${encodeURIComponent(page.slug)}/draft`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          body,
          ...(isFaq ? { faqItems } : {}),
        }),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not save draft.");
        return;
      }
      setMessage("Draft saved. Live published page remains unchanged until you click Publish.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  async function publishPage() {
    if (publishing || saving) return;
    setPublishing(true);
    setMessage("");
    setError("");
    try {
      // Save latest editor changes into draft first so publish always ships what the admin sees
      const draftRes = await fetch(
        `/api/admin/pages/${encodeURIComponent(page.slug)}/draft`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: title.trim(),
            body,
            ...(isFaq ? { faqItems } : {}),
          }),
        },
      );
      if (!draftRes.ok) {
        const draftErr = (await draftRes.json().catch(() => null)) as { error?: string } | null;
        setError(draftErr?.error || "Could not validate draft before publishing.");
        return;
      }

      const res = await fetch(`/api/admin/pages/${encodeURIComponent(page.slug)}/publish`, {
        method: "POST",
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not publish page.");
        return;
      }
      setMessage("Page published. Changes are live on the storefront immediately.");
      router.refresh();
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={saveDraft} disabled={saving || publishing} className="btn-line">
            {saving ? "Saving…" : "Save Draft"}
          </button>
          <button type="button" onClick={publishPage} disabled={saving || publishing} className="btn">
            {publishing ? "Publishing…" : "Publish"}
          </button>
          <Link href={`/admin/content/${page.slug}/preview`} className="btn-line">
            Preview
          </Link>
        </div>
        <Link href="/admin/content" className="text-body-sm text-primary underline">
          ← Back to pages
        </Link>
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

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
        <div className="flex flex-wrap items-center gap-3 text-mono-sm">
          <span className="text-on-surface-variant">Public URL: {page.url}</span>
          <span
            className={`rounded px-2 py-0.5 ${
              page.published ? "bg-primary/10 text-primary" : "bg-surface-low text-on-surface-variant"
            }`}
          >
            {page.published ? "Published" : "Not yet published"}
          </span>
          {page.hasDraft ? (
            <span className="rounded bg-amber-100 px-2 py-0.5 text-amber-800">
              Unpublished draft changes
            </span>
          ) : null}
        </div>

        <label className="mt-5 flex flex-col gap-1 text-body-sm">
          <span className="font-medium">Page title *</span>
          <input
            className="field"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={160}
          />
        </label>

        <label className="mt-4 flex flex-col gap-1 text-body-sm">
          <span className="font-medium">
            Page content (plain text; separate paragraphs with a blank line)
          </span>
          <textarea
            className="field min-h-64 font-body"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Write safe plain-text paragraphs. HTML scripts are rejected."
          />
        </label>

        {isFaq && (
          <div className="mt-6 border-t border-outline-variant pt-5">
            <div className="flex items-center justify-between">
              <h2 className="font-title text-title-sm">Structured FAQ items</h2>
              <button
                type="button"
                className="btn-line"
                onClick={() => setFaqItems((cur) => [...cur, { question: "", answer: "" }])}
              >
                + Add FAQ
              </button>
            </div>
            <div className="mt-3 flex flex-col gap-3">
              {faqItems.map((item, idx) => (
                <div
                  key={idx}
                  className="grid gap-2 rounded border border-outline-variant bg-surface-low p-3"
                >
                  <input
                    className="field"
                    value={item.question}
                    placeholder="Question"
                    onChange={(e) =>
                      setFaqItems((cur) =>
                        cur.map((x, i) => (i === idx ? { ...x, question: e.target.value } : x)),
                      )
                    }
                  />
                  <textarea
                    className="field min-h-16"
                    value={item.answer}
                    placeholder="Answer"
                    onChange={(e) =>
                      setFaqItems((cur) =>
                        cur.map((x, i) => (i === idx ? { ...x, answer: e.target.value } : x)),
                      )
                    }
                  />
                  <button
                    type="button"
                    className="self-end text-body-sm text-error underline"
                    onClick={() => setFaqItems((cur) => cur.filter((_, i) => i !== idx))}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
