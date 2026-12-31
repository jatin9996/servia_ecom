"use client";

import { useEffect, useId, useRef, useState } from "react";
import { previewSrcDoc } from "@/lib/email-preview-sanitize";

type PreviewTab = "html" | "text" | "pdf";
type PreviewViewport = "desktop" | "mobile";

export function EmailPreviewModal({
  open,
  template,
  html,
  text,
  pdfUrl,
  loading,
  error,
  onClose,
}: {
  open: boolean;
  template?: string;
  html: string;
  text: string;
  pdfUrl?: string;
  loading: boolean;
  error: string;
  onClose: () => void;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);
  const [tab, setTab] = useState<PreviewTab>("html");
  const [viewport, setViewport] = useState<PreviewViewport>("desktop");

  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const dialog = document.getElementById(titleId)?.closest("[role='dialog']");
        if (!dialog) return;
        const focusable = Array.from(
          dialog.querySelectorAll<HTMLElement>(
            "button, [href], iframe, textarea, input, select, [tabindex]:not([tabindex='-1'])",
          ),
        ).filter((node) => !node.hasAttribute("disabled"));
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused.current?.focus();
    };
  }, [open, onClose, titleId]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-3 sm:items-center">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-outline-variant bg-surface-lowest"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant px-4 py-3">
          <h2 id={titleId} className="font-title text-title-md text-on-surface">
            Preview {template ? template.replace(/_/g, " ") : "template"}
          </h2>
          <button ref={closeRef} className="btn-line" type="button" onClick={onClose}>
            Close
          </button>
        </div>
        <div className="flex flex-wrap gap-2 border-b border-outline-variant px-4 py-3">
          <button className={tab === "html" ? "btn" : "btn-line"} type="button" onClick={() => setTab("html")}>
            HTML
          </button>
          <button className={tab === "text" ? "btn" : "btn-line"} type="button" onClick={() => setTab("text")}>
            Plain text
          </button>
          {pdfUrl ? (
            <button className={tab === "pdf" ? "btn" : "btn-line"} type="button" onClick={() => setTab("pdf")}>
              PDF attachment
            </button>
          ) : null}
          <button
            className={viewport === "desktop" ? "btn" : "btn-line"}
            type="button"
            onClick={() => setViewport("desktop")}
          >
            Desktop
          </button>
          <button
            className={viewport === "mobile" ? "btn" : "btn-line"}
            type="button"
            onClick={() => setViewport("mobile")}
          >
            Mobile
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-auto p-4">
          {loading ? (
            <p className="font-body text-body-md text-on-surface-variant">Loading preview…</p>
          ) : null}
          {error ? (
            <p className="font-body text-body-md text-error" role="alert">
              {error}
            </p>
          ) : null}
          {!loading && !error && tab === "html" ? (
            <div className={viewport === "mobile" ? "mx-auto w-[375px] max-w-full" : "w-full"}>
              <iframe
                title="Branded email HTML preview"
                sandbox=""
                referrerPolicy="no-referrer"
                srcDoc={previewSrcDoc(html)}
                className="h-[60vh] w-full rounded-lg border border-outline-variant bg-white"
              />
            </div>
          ) : null}
          {!loading && !error && tab === "text" ? (
            <pre className="whitespace-pre-wrap rounded-xl border border-outline-variant bg-surface-low p-4 font-body text-body-md">
              {text || "No plain-text preview is available."}
            </pre>
          ) : null}
          {!loading && !error && tab === "pdf" && pdfUrl ? (
            <iframe
              title="Synthetic invoice PDF preview"
              src={pdfUrl}
              className="h-[60vh] w-full rounded-lg border border-outline-variant bg-white"
            />
          ) : null}
        </div>
      </div>
    </div>
  );
}
