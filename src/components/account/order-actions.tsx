"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CustomerOrderActions({
  orderId,
  orderNumber,
  status,
  paymentStatus,
  email,
  token,
  allowManage = true,
}: {
  orderId: string;
  orderNumber: string;
  status: string;
  paymentStatus: string;
  email?: string;
  token?: string;
  allowManage?: boolean;
}) {
  const router = useRouter();
  const [mode, setMode] = useState<"idle" | "cancel" | "return">("idle");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const canCancel = allowManage && (status === "PENDING" || status === "CONFIRMED");
  const canReturn = allowManage && status === "DELIVERED";
  const showInvoice = paymentStatus === "PAID" || paymentStatus === "COD" || paymentStatus === "REFUNDED" || paymentStatus === "PARTIALLY_REFUNDED";

  const invoiceQuery = new URLSearchParams();
  if (token) invoiceQuery.set("token", token);
  else if (email) invoiceQuery.set("email", email);
  const invoiceHref = `/api/orders/${encodeURIComponent(orderNumber)}/invoice${
    invoiceQuery.size ? `?${invoiceQuery}` : ""
  }`;

  async function submit() {
    setPending(true);
    setError("");
    const path =
      mode === "cancel"
        ? `/api/account/orders/${encodeURIComponent(orderNumber)}/cancel`
        : `/api/account/orders/${encodeURIComponent(orderId)}/returns`;
    const response = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        mode === "cancel" ? { reason: reason.trim() || undefined } : { reason: reason.trim() },
      ),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not update this order.");
      return;
    }
    setMode("idle");
    setReason("");
    router.refresh();
  }

  if (!canCancel && !canReturn && !showInvoice) return null;

  return (
    <div className="flex flex-col items-end gap-2">
      <div className="flex flex-wrap justify-end gap-2">
        {showInvoice ? (
          <a href={invoiceHref} className="btn-line" target="_blank" rel="noreferrer">
            Download Invoice
          </a>
        ) : null}
        {canCancel ? (
          <button type="button" className="btn-line" onClick={() => setMode(mode === "cancel" ? "idle" : "cancel")}>
            Cancel order
          </button>
        ) : null}
        {canReturn ? (
          <button type="button" className="btn-line" onClick={() => setMode(mode === "return" ? "idle" : "return")}>
            Request return
          </button>
        ) : null}
      </div>
      {mode !== "idle" ? (
        <div className="w-full max-w-xs">
          <input
            className="field"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={mode === "return" ? "Reason (at least 4 characters)" : "Reason (optional)"}
            minLength={mode === "return" ? 4 : undefined}
          />
          <button
            type="button"
            className="btn mt-2 w-full"
            disabled={pending || (mode === "return" && reason.trim().length < 4)}
            onClick={() => void submit()}
          >
            {pending ? "Sending…" : mode === "cancel" ? "Confirm cancel" : "Submit return"}
          </button>
        </div>
      ) : null}
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}
