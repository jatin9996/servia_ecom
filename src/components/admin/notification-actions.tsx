"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NotificationActions({
  mode,
  notificationId,
  template,
}: {
  mode: "detail" | "process";
  notificationId?: string;
  template?: string;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const [preview, setPreview] = useState("");

  async function run(path: string, confirmSend = false) {
    if (confirmSend && !window.confirm("This will send an email. Continue?")) return;
    setPending(true);
    setMessage("");
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(confirmSend ? { confirm: "SEND" } : {}),
    });
    const data = (await response.json().catch(() => null)) as { error?: string; message?: string } | null;
    setPending(false);
    if (!response.ok) {
      setMessage(data?.error ?? "The notification action could not be completed.");
      return;
    }
    setMessage(data?.message ?? "Notification action processed.");
    router.refresh();
  }

  async function loadPreview() {
    if (!template) return;
    setPending(true);
    const response = await fetch(`/api/admin/notifications/preview/${encodeURIComponent(template)}`);
    const data = (await response.json().catch(() => null)) as { data?: { text?: string }; error?: string } | null;
    setPending(false);
    if (!response.ok) {
      setMessage(data?.error ?? "Preview is unavailable.");
      return;
    }
    setPreview(data?.data?.text ?? "");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        {mode === "detail" && notificationId ? (
          <>
            <button className="btn" type="button" disabled={pending} onClick={() => void run(`/api/admin/notifications/${notificationId}/retry`, true)}>
              {pending ? "Working…" : "Retry"}
            </button>
            <button className="btn-line" type="button" disabled={pending} onClick={() => void run(`/api/admin/notifications/${notificationId}/resend`, true)}>
              Resend
            </button>
            <button className="btn-line" type="button" disabled={pending} onClick={() => void loadPreview()}>
              Preview template
            </button>
          </>
        ) : (
          <button className="btn-line" type="button" disabled={pending} onClick={() => void run("/api/admin/notifications/process-due")}>
            {pending ? "Refreshing…" : "Refresh due notifications"}
          </button>
        )}
      </div>
      {message ? <p className="font-body text-body-md text-on-surface-variant">{message}</p> : null}
      {preview ? <pre className="whitespace-pre-wrap rounded-xl border border-outline-variant bg-surface-lowest p-4 font-body text-body-md">{preview}</pre> : null}
    </div>
  );
}
