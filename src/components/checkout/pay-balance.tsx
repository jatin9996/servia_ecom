"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { inr } from "@/lib/pricing";

export function PayBalance({
  orderNumber,
  total,
  mode,
}: {
  orderNumber: string;
  total: number;
  mode: "demo" | "razorpay";
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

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
    setPending(false);
    setError(
      "Open checkout again to pay with Razorpay, or contact care@seravia.life with this order number."
    );
  }

  return (
    <div className="mt-6 rounded-lg border border-primary/40 bg-surface-lowest p-4">
      <p className="font-body text-body-md text-on-surface">
        This order is waiting for payment.
      </p>
      <button type="button" className="btn mt-3" disabled={pending} onClick={() => void pay()}>
        {pending ? "Confirming…" : `Pay ${inr(total)}`}
      </button>
      {error ? (
        <p className="mt-2 font-body text-body-md text-error">{error}</p>
      ) : null}
    </div>
  );
}
