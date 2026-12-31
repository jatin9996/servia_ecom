"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EmailPreviewModal } from "@/components/admin/email-preview-modal";
import { parseEmailPreviewResponse } from "@/lib/notification-preview";

export function NotificationActions({
  mode,
  notificationId,
  template,
  canPreview = true,
  canRetry = false,
  canResend = false,
  canProcess = false,
  retryDisabledReason,
  resendDisabledReason,
  previewDisabledReason,
  processDisabledReason,
}: {
  mode: "detail" | "process";
  notificationId?: string;
  template?: string;
  canPreview?: boolean;
  canRetry?: boolean;
  canResend?: boolean;
  canProcess?: boolean;
  retryDisabledReason?: string;
  resendDisabledReason?: string;
  previewDisabledReason?: string;
  processDisabledReason?: string;
}) {
  const router = useRouter();
  const inFlight = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewText, setPreviewText] = useState("");

  async function run(path: string, confirmSend = false) {
    if (inFlight.current) return;
    if (confirmSend && !window.confirm("This will send an email. Continue?")) return;
    inFlight.current = true;
    setPending(true);
    setMessage("");
    try {
      const response = await fetch(path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(confirmSend ? { confirm: "SEND" } : {}),
      });
      const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
      if (!response.ok) {
        setMessage(data?.error ?? "The notification action could not be completed.");
        return;
      }
      setMessage(data?.message ?? "Notification action processed.");
      router.refresh();
    } catch {
      setMessage("The notification action could not be completed.");
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  async function loadPreview() {
    if (!template || inFlight.current) return;
    inFlight.current = true;
    setPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewError("");
    setPreviewHtml("");
    setPreviewText("");
    try {
      const response = await fetch(`/api/admin/notifications/preview/${encodeURIComponent(template)}`);
      const payload = await response.json().catch(() => null);
      const parsed = parseEmailPreviewResponse(payload);
      if (!response.ok || !parsed) {
        const error =
          payload && typeof payload === "object" && "error" in payload
            ? String((payload as { error?: string }).error || "")
            : "";
        setPreviewError(error || "Preview is unavailable.");
        return;
      }
      setPreviewHtml(parsed.html);
      setPreviewText(parsed.text);
    } catch {
      setPreviewError("Preview is unavailable.");
    } finally {
      setPreviewLoading(false);
      inFlight.current = false;
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {mode === "detail" && notificationId ? (
          <>
            <button
              className="btn"
              type="button"
              disabled={pending || !canRetry}
              title={retryDisabledReason}
              onClick={() => void run(`/api/admin/notifications/${notificationId}/retry`, true)}
            >
              {pending ? "Working…" : "Retry"}
            </button>
            <button
              className="btn-line"
              type="button"
              disabled={pending || !canResend}
              title={resendDisabledReason}
              onClick={() => void run(`/api/admin/notifications/${notificationId}/resend`, true)}
            >
              Resend
            </button>
            <button
              className="btn-line"
              type="button"
              disabled={pending || !canPreview}
              title={previewDisabledReason}
              onClick={() => void loadPreview()}
            >
              Preview template
            </button>
          </>
        ) : (
          <button
            className="btn-line"
            type="button"
            disabled={pending || !canProcess}
            title={processDisabledReason}
            onClick={() => void run("/api/admin/notifications/process-due")}
          >
            {pending ? "Refreshing…" : "Refresh due notifications"}
          </button>
        )}
      </div>
      {mode === "detail" ? (
        <div className="space-y-1 font-body text-body-md text-on-surface-variant">
          {!canRetry && retryDisabledReason ? <p>Retry unavailable: {retryDisabledReason}</p> : null}
          {!canResend && resendDisabledReason ? <p>Resend unavailable: {resendDisabledReason}</p> : null}
        </div>
      ) : !canProcess && processDisabledReason ? (
        <p className="font-body text-body-md text-on-surface-variant">{processDisabledReason}</p>
      ) : null}
      {message ? <p className="font-body text-body-md text-on-surface-variant">{message}</p> : null}
      <EmailPreviewModal
        open={previewOpen}
        template={template}
        html={previewHtml}
        text={previewText}
        loading={previewLoading}
        error={previewError}
        onClose={() => setPreviewOpen(false)}
      />
    </div>
  );
}
