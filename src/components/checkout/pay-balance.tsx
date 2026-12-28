"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/pricing";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";
import { UnpaidTimer } from "@/components/checkout/unpaid-timer";

export function PayBalance({
  orderNumber,
  total,
  mode,
  email,
  token,
  contact,
  expiresAt,
}: {
  orderNumber: string;
  total: number;
  mode: "demo" | "razorpay";
  email?: string;
  token?: string;
  contact?: string;
  expiresAt?: string | null;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [confirming, setConfirming] = useState(false);

  async function pay() {
    setPending(true);
    setError("");
    if (mode === "demo") {
      const response = await fetch("/api/payments/simulate-capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber }),
      });
      setPending(false);
      if (!response.ok) {
        const data = (await response.json()) as { error?: string };
        setError(data.error ?? "Payment failed.");
        return;
      }
      router.refresh();
      return;
    }

    const session = await fetch("/api/payments/session", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, email, token }),
    });
    const data = (await session.json()) as {
      error?: string;
      mode?: string;
      key?: string;
      amount?: number;
      currency?: string;
      razorpayOrderId?: string | null;
    };
    if (!session.ok || data.mode !== "razorpay" || !data.razorpayOrderId || !data.key || !data.amount) {
      setPending(false);
      setError(data.error ?? "Razorpay checkout could not start.");
      return;
    }

    try {
      const payload = await openRazorpayCheckout({
        key: data.key,
        amount: data.amount,
        currency: data.currency ?? "INR",
        orderId: data.razorpayOrderId,
        orderNumber,
        email,
        contact,
      });
      if (!payload) {
        setPending(false);
        setError("Payment was cancelled. You can try again from this page.");
        return;
      }
      setConfirming(true);
      const verify = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber, ...payload }),
      });
      setPending(false);
      setConfirming(false);
      if (!verify.ok) {
        const verifyData = (await verify.json()) as { error?: string };
        setError(
          verifyData.error ??
            "Payment reached Razorpay but could not be confirmed. Keep the payment id and contact our support team via the Contact page.",
        );
        return;
      }
      router.refresh();
    } catch (err) {
      setPending(false);
      setConfirming(false);
      setError(
        err instanceof Error
          ? err.message
          : "Razorpay checkout could not open. Refresh and try again.",
      );
    }
  }

  return (
    <div className="mt-6 rounded-lg border border-primary/40 bg-surface-lowest p-4">
      <p className="font-body text-body-md text-on-surface">
        This order is waiting for payment.
      </p>
      {expiresAt ? <UnpaidTimer expiresAt={expiresAt} /> : null}
      {mode === "razorpay" ? (
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Razorpay test or live checkout will open for this order.
        </p>
      ) : null}
      <button type="button" className="btn mt-3" disabled={pending} onClick={() => void pay()}>
        {confirming
          ? "Confirming payment…"
          : pending
            ? "Opening Razorpay…"
            : `Pay ${inr(total)}`}
      </button>
      {confirming ? (
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          Payment is being confirmed with Razorpay. This can take a few seconds.
        </p>
      ) : null}
      {error ? (
        <p className="mt-2 font-body text-body-md text-error">{error}</p>
      ) : null}
    </div>
  );
}
