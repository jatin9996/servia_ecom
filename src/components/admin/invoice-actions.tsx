"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function InvoiceActions({ invoiceId }: { invoiceId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");

  async function resend() {
    if (!window.confirm("This will resend the invoice email. Continue?")) return;
    setPending(true);
    setMessage("");
    const response = await fetch(`/api/admin/invoices/${invoiceId}/resend`, {
      method: "POST",
    });
    const data = (await response.json().catch(() => null)) as { error?: string } | null;
    setPending(false);
    if (!response.ok) {
      setMessage(data?.error ?? "Could not resend the invoice email.");
      return;
    }
    setMessage("Invoice email processed.");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <a className="btn-line" href={`/api/admin/invoices/${invoiceId}/download`}>
        Download Invoice
      </a>
      <button className="btn" type="button" disabled={pending} onClick={() => void resend()}>
        {pending ? "Sending…" : "Resend email"}
      </button>
      {message ? <p className="font-body text-body-md text-on-surface-variant">{message}</p> : null}
    </div>
  );
}
