"use client";

import { useEffect, useRef, useState } from "react";
import { EmailPreviewModal } from "@/components/admin/email-preview-modal";
import { parseEmailPreviewResponse } from "@/lib/notification-preview";
import { formatIstDateTime } from "@/lib/format-datetime";

const TEMPLATES = [
  "welcome",
  "password_reset",
  "order_confirmed",
  "invoice_issued",
  "order_shipped",
  "contact_acknowledgement",
  "contact_form",
];

type TestStatus = {
  readiness: string;
  sendEnabled: boolean;
  deliveryMode: string;
  transport: string;
  transportReady: boolean;
  dkim?: { enabled?: boolean; keyConfigured?: boolean; selector?: string };
  testRecipients?: string[];
  testModeEnabled?: boolean;
  mailboxVerificationRequired?: boolean;
};

type HistoryRow = {
  id: string;
  createdAt: string;
  previousState?: string | null;
  newState?: string | null;
  resultSafe?: string | null;
};

export function EmailTestPanel() {
  const inFlight = useRef(false);
  const [template, setTemplate] = useState("welcome");
  const [status, setStatus] = useState<TestStatus | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [error, setError] = useState("");
  const [result, setResult] = useState("");
  const [pending, setPending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewText, setPreviewText] = useState("");

  useEffect(() => {
    void refresh();
  }, []);

  async function refresh() {
    try {
      const [statusRes, historyRes] = await Promise.all([
        fetch("/api/admin/notifications/email-test/status"),
        fetch("/api/admin/notifications/email-test/history"),
      ]);
      const statusJson = await statusRes.json().catch(() => null);
      const historyJson = await historyRes.json().catch(() => null);
      if (!statusRes.ok) {
        setError(statusJson?.error ?? "Email test status is unavailable.");
        return;
      }
      setStatus(statusJson as TestStatus);
      setHistory(Array.isArray(historyJson) ? historyJson : []);
    } catch {
      setError("Email test status is unavailable.");
    }
  }

  async function loadPreview() {
    if (inFlight.current) return;
    inFlight.current = true;
    setPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewError("");
    try {
      const response = await fetch(`/api/admin/notifications/email-test/preview/${encodeURIComponent(template)}`);
      const payload = await response.json().catch(() => null);
      const parsed = parseEmailPreviewResponse(payload);
      if (!response.ok || !parsed) {
        setPreviewError("Preview is unavailable.");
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

  async function sendTest() {
    if (inFlight.current || !status?.sendEnabled) return;
    if (!window.confirm("Send a synthetic controlled test email to the approved recipient?")) return;
    inFlight.current = true;
    setPending(true);
    setResult("");
    try {
      const response = await fetch("/api/admin/notifications/email-test/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template, confirm: "SEND" }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; readiness?: string; providerAccepted?: boolean }
        | null;
      if (!response.ok) {
        setResult(data?.error ?? "TEST FAILED");
        return;
      }
      setResult(
        data?.providerAccepted
          ? "PROVIDER ACCEPTED. MANUAL MAILBOX VERIFICATION REQUIRED."
          : data?.readiness || "TEST FAILED",
      );
      await refresh();
    } catch {
      setResult("TEST FAILED");
    } finally {
      setPending(false);
      inFlight.current = false;
    }
  }

  const recipient = status?.testRecipients?.[0] || "Not configured";
  const dkimLabel = status?.dkim?.enabled
    ? status.dkim.keyConfigured
      ? `Configured (${status.dkim.selector || "selector unset"})`
      : "DKIM NOT CONFIGURED"
    : "DKIM disabled";

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
      <p className="font-mono text-mono-sm text-secondary">CONTROLLED EMAIL TESTING</p>
      <h2 className="mt-1 font-title text-title-md text-on-surface">Synthetic template tests</h2>
      <p className="mt-1 font-body text-body-md text-on-surface-variant">
        Test sending stays disabled until staging test mode is explicitly configured. Customer data is never used.
      </p>
      {error ? <p className="mt-3 font-body text-body-md text-error">{error}</p> : null}
      <dl className="mt-4 grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
        <div>Readiness: {status?.readiness || "Loading…"}</div>
        <div>Delivery mode: {status?.deliveryMode || "—"}</div>
        <div>Transport: {status?.transport || "—"}</div>
        <div>Transport ready: {status?.transportReady ? "Yes" : "No"}</div>
        <div>DKIM: {dkimLabel}</div>
        <div>Approved recipient: {recipient}</div>
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="font-label text-label-sm text-on-surface">
          Template
          <select className="field mt-1" value={template} onChange={(event) => setTemplate(event.target.value)}>
            {TEMPLATES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn-line" type="button" onClick={() => void loadPreview()}>
          Preview template
        </button>
        <button
          className="btn"
          type="button"
          disabled={pending || !status?.sendEnabled}
          onClick={() => void sendTest()}
        >
          {pending ? "Sending…" : "Send controlled test email"}
        </button>
      </div>
      {!status?.sendEnabled ? (
        <p className="mt-3 font-body text-body-md text-on-surface-variant">
          Send remains disabled until EMAIL_TEST_MODE is activated on staging.
        </p>
      ) : null}
      {result ? <p className="mt-3 font-body text-body-md text-on-surface">{result}</p> : null}
      <div className="mt-4">
        <p className="font-title text-title-md">Test attempt history</p>
        {history.length === 0 ? (
          <p className="mt-2 font-body text-body-md text-on-surface-variant">No controlled tests have been recorded.</p>
        ) : (
          <ul className="mt-2 space-y-1 font-body text-body-md text-on-surface-variant">
            {history.map((row) => (
              <li key={row.id}>
                {formatIstDateTime(row.createdAt)} · {row.previousState} · {row.newState}
                {row.resultSafe ? ` · ${row.resultSafe}` : ""}
              </li>
            ))}
          </ul>
        )}
      </div>
      <EmailPreviewModal
        open={previewOpen}
        template={template}
        html={previewHtml}
        text={previewText}
        loading={previewLoading}
        error={previewError}
        onClose={() => setPreviewOpen(false)}
      />
    </section>
  );
}
