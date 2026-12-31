"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { EmailPreviewModal } from "@/components/admin/email-preview-modal";
import { parseEmailPreviewResponse } from "@/lib/notification-preview";
import { formatIstDateTime } from "@/lib/format-datetime";
import { filterEmailTemplates, type EmailTemplateRow } from "@/lib/email-template-filter";

type TestStatus = {
  readiness: string;
  sendEnabled: boolean;
  deliveryMode: string;
  transport: string;
  transportReady: boolean;
  environment?: string;
  identityVerified?: boolean;
  fromName?: string;
  fromEmail?: string;
  replyTo?: string;
  dkim?: { enabled?: boolean; keyConfigured?: boolean; selector?: string };
  testRecipients?: string[];
  testModeEnabled?: boolean;
  mailboxVerificationRequired?: boolean;
  oauthReauthorizationRequired?: boolean;
  oauthDiagnostic?: string;
  templateCount?: number;
};

type HistoryRow = {
  id: string;
  createdAt: string;
  previousState?: string | null;
  newState?: string | null;
  resultSafe?: string | null;
};

type RegistryResponse = {
  categories?: string[];
  total?: number;
  previewable?: number;
  sendEligible?: number;
  templates?: EmailTemplateRow[];
};

function statusTone(value: string) {
  if (value === "TEST MODE READY") return "text-on-surface";
  if (value === "PROVIDER ACCEPTED" || value.includes("PROVIDER ACCEPTED")) return "text-on-surface";
  if (value === "TEST FAILED" || value === "FAILED") return "text-error";
  return "text-on-surface-variant";
}

export function EmailTestPanel() {
  const inFlight = useRef(false);
  const [template, setTemplate] = useState("");
  const [templates, setTemplates] = useState<EmailTemplateRow[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [audience, setAudience] = useState("");
  const [status, setStatus] = useState<TestStatus | null>(null);
  const [history, setHistory] = useState<HistoryRow[]>([]);
  const [error, setError] = useState("");
  const [registryError, setRegistryError] = useState("");
  const [loading, setLoading] = useState(true);
  const [result, setResult] = useState("");
  const [messageId, setMessageId] = useState("");
  const [pending, setPending] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState("");
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewText, setPreviewText] = useState("");
  const [pdfUrl, setPdfUrl] = useState("");
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const visible = useMemo(
    () => filterEmailTemplates(templates, { search, category, audience }),
    [templates, search, category, audience],
  );
  const selected = templates.find((row) => row.id === template) || visible[0];

  useEffect(() => {
    void refresh();
  }, []);

  useEffect(() => {
    if (!template && visible[0]) setTemplate(visible[0].id);
  }, [template, visible]);

  async function refresh() {
    setLoading(true);
    setError("");
    setRegistryError("");
    try {
      const [statusRes, historyRes, templatesRes] = await Promise.all([
        fetch("/api/admin/notifications/email-test/status"),
        fetch("/api/admin/notifications/email-test/history"),
        fetch("/api/admin/notifications/email-test/templates"),
      ]);
      const statusJson = await statusRes.json().catch(() => null);
      const historyJson = await historyRes.json().catch(() => null);
      const templatesJson = (await templatesRes.json().catch(() => null)) as RegistryResponse | null;
      if (!statusRes.ok) {
        setError(statusJson?.error ?? "Email test status is unavailable.");
      } else {
        setStatus(statusJson as TestStatus);
      }
      setHistory(Array.isArray(historyJson) ? historyJson : []);
      if (!templatesRes.ok) {
        setRegistryError(templatesJson && "error" in templatesJson ? String((templatesJson as { error?: string }).error) : "Template registry is unavailable.");
        setTemplates([]);
      } else {
        setTemplates(Array.isArray(templatesJson?.templates) ? templatesJson.templates : []);
        setCategories(Array.isArray(templatesJson?.categories) ? templatesJson.categories : []);
      }
    } catch {
      setError("Email test status is unavailable.");
      setRegistryError("Template registry is unavailable.");
    } finally {
      setLoading(false);
    }
  }

  async function loadPreview() {
    if (inFlight.current || !selected?.previewAvailable) return;
    inFlight.current = true;
    setPreviewOpen(true);
    setPreviewLoading(true);
    setPreviewError("");
    setPdfUrl("");
    try {
      const response = await fetch(`/api/admin/notifications/email-test/preview/${encodeURIComponent(selected.id)}`);
      const payload = await response.json().catch(() => null);
      const parsed = parseEmailPreviewResponse(payload);
      if (!response.ok || !parsed) {
        setPreviewError("Preview is unavailable.");
        return;
      }
      setPreviewHtml(parsed.html);
      setPreviewText(parsed.text);
      const attachment = payload?.attachment;
      if (attachment?.pdfBase64 && attachment?.contentType === "application/pdf") {
        setPdfUrl(`data:application/pdf;base64,${attachment.pdfBase64}`);
      }
      setChecked((current) => ({ ...current, [selected.id]: true }));
    } catch {
      setPreviewError("Preview is unavailable.");
    } finally {
      setPreviewLoading(false);
      inFlight.current = false;
    }
  }

  async function sendTest() {
    if (inFlight.current || !status?.sendEnabled || !selected?.sendEligible) return;
    if (!window.confirm("Send a synthetic controlled test email to the approved recipient?")) return;
    inFlight.current = true;
    setPending(true);
    setResult("");
    setMessageId("");
    try {
      const response = await fetch("/api/admin/notifications/email-test/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template: selected.id, confirm: "SEND" }),
      });
      const data = (await response.json().catch(() => null)) as
        | { error?: string; readiness?: string; providerAccepted?: boolean; messageId?: string }
        | null;
      if (!response.ok) {
        setResult(data?.error ?? "TEST FAILED");
        return;
      }
      setMessageId(data?.messageId || "");
      setResult(
        data?.providerAccepted
          ? "PROVIDER ACCEPTED. DELIVERY UNVERIFIED. MANUAL MAILBOX VERIFICATION REQUIRED."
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
  const sendDisabled = pending || !status?.sendEnabled || !selected?.sendEligible;

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
      <p className="font-mono text-mono-sm text-secondary">CONTROLLED EMAIL TESTING</p>
      <h2 className="mt-1 font-title text-title-md text-on-surface">Synthetic template tests</h2>
      <p className="mt-1 font-body text-body-md text-on-surface-variant">
        Template visibility is separate from send permission. Sending stays disabled until staging test mode is ready and the template is allowlisted.
      </p>
      {loading ? <p className="mt-3 font-body text-body-md text-on-surface-variant">Loading email testing panel…</p> : null}
      {error ? <p className="mt-3 font-body text-body-md text-error">{error}</p> : null}
      {registryError ? <p className="mt-3 font-body text-body-md text-error">{registryError}</p> : null}
      {status?.oauthReauthorizationRequired ? (
        <p className="mt-3 font-body text-body-md text-error">{status.oauthDiagnostic || "Gmail OAuth reauthorization is required."}</p>
      ) : null}
      <dl className="mt-4 grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
        <div>Readiness: {status?.readiness || "Loading…"}</div>
        <div>
          Panel status:{" "}
          {result.includes("FAILED")
            ? "FAILED"
            : result.includes("PROVIDER ACCEPTED")
              ? "PROVIDER ACCEPTED · DELIVERY UNVERIFIED"
              : status?.readiness === "SIMULATION MODE" || status?.deliveryMode === "simulated"
                ? "SIMULATED"
                : status?.readiness === "TEST MODE DISABLED"
                  ? "TEST MODE DISABLED"
                  : status?.readiness === "TEST MODE READY"
                    ? "TEST MODE READY"
                    : status?.readiness || "Loading…"}
        </div>
        <div>Environment: {status?.environment || "—"}</div>
        <div>Delivery mode: {status?.deliveryMode || "—"}</div>
        <div>Transport: {status?.transport || "—"}</div>
        <div>Transport ready: {status?.transportReady ? "Yes" : "No"}</div>
        <div>Test mode: {status?.testModeEnabled ? "Enabled" : "Disabled"}</div>
        <div>Sender identity: {status?.identityVerified ? "Verified" : "Not verified"}</div>
        <div>From: {status?.fromName || "—"} {status?.fromEmail ? `<${status.fromEmail}>` : ""}</div>
        <div>DKIM: {dkimLabel}</div>
        <div>Approved recipient: {recipient}</div>
        <div>Templates available: {templates.length}</div>
        <div>Mailbox status: DELIVERY UNVERIFIED</div>
      </dl>
      <div className="mt-4 grid gap-3 md:grid-cols-3">
        <label className="font-label text-label-sm text-on-surface">
          Search templates
          <input className="field mt-1" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name" />
        </label>
        <label className="font-label text-label-sm text-on-surface">
          Category
          <select className="field mt-1" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </label>
        <label className="font-label text-label-sm text-on-surface">
          Audience
          <select className="field mt-1" value={audience} onChange={(event) => setAudience(event.target.value)}>
            <option value="">Customer and admin</option>
            <option value="customer">Customer</option>
            <option value="admin">Admin</option>
          </select>
        </label>
      </div>
      {!loading && !registryError && visible.length === 0 ? (
        <p className="mt-3 font-body text-body-md text-on-surface-variant">No templates match these filters.</p>
      ) : null}
      <div className="mt-4 grid gap-3 md:grid-cols-2">
        <label className="font-label text-label-sm text-on-surface">
          Template
          <select
            className="field mt-1"
            value={selected?.id || ""}
            onChange={(event) => setTemplate(event.target.value)}
          >
            {visible.map((item) => (
              <option key={item.id} value={item.id}>
                {item.displayName} ({item.id})
              </option>
            ))}
          </select>
        </label>
        <div className="font-body text-body-md text-on-surface-variant">
          <p>Preview: {selected?.previewAvailable ? "Available" : "Unavailable"}</p>
          <p>Controlled testing: {selected?.sendEligible ? "Eligible" : "Not eligible"}</p>
          {selected?.disabledReason ? <p>{selected.disabledReason}</p> : null}
        </div>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn-line" type="button" disabled={!selected?.previewAvailable} onClick={() => void loadPreview()}>
          Preview template
        </button>
        <button className="btn" type="button" disabled={sendDisabled} onClick={() => void sendTest()}>
          {pending ? "Sending…" : "Send controlled test email"}
        </button>
      </div>
      {!status?.sendEnabled ? (
        <p className="mt-3 font-body text-body-md text-on-surface-variant">
          Send remains disabled until EMAIL_TEST_MODE is activated on staging.
        </p>
      ) : null}
      {result ? <p className={`mt-3 font-body text-body-md ${statusTone(result)}`}>{result}</p> : null}
      {messageId ? (
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Provider message ID {messageId}. DELIVERY UNVERIFIED. MANUAL MAILBOX VERIFICATION REQUIRED.
        </p>
      ) : null}
      {pdfUrl ? (
        <p className="mt-3 font-body text-body-md">
          <a className="text-primary underline" href={pdfUrl} target="_blank" rel="noreferrer">
            Open synthetic invoice PDF preview
          </a>
        </p>
      ) : null}
      <div className="mt-4">
        <p className="font-title text-title-md">Guided testing checklist</p>
        <ul className="mt-2 max-h-48 space-y-1 overflow-auto font-body text-body-md text-on-surface-variant">
          {templates.map((item) => (
            <li key={item.id}>
              {checked[item.id] ? "Previewed" : "Pending preview"} · {item.displayName}
            </li>
          ))}
        </ul>
      </div>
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
        template={selected?.id}
        html={previewHtml}
        text={previewText}
        pdfUrl={pdfUrl}
        loading={previewLoading}
        error={previewError}
        onClose={() => setPreviewOpen(false)}
      />
    </section>
  );
}
