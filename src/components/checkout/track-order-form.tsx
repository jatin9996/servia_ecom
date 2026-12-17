"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TrackOrderForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/orders/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber, email }),
    });
    const data = (await response.json()) as {
      error?: string;
      orderNumber?: string;
    };
    setPending(false);

    if (!response.ok || !data.orderNumber) {
      setError(data.error ?? "Order not found.");
      return;
    }

    router.push(`/order/${data.orderNumber}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-md rounded-2xl border border-line bg-ivory p-7 sm:p-8"
    >
      <p className="eyebrow">Order lookup</p>
      <h1 className="mt-2 font-serif text-4xl text-ink">Track your order</h1>
      <p className="mt-2 text-sm text-stone">
        Enter the order number and email address used at checkout.
      </p>

      <div className="mt-5">
        <label className="label">Order number</label>
        <input
          required
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder="e.g. SRV-A1C3E890"
          className="field uppercase"
        />
      </div>

      <div className="mt-4">
        <label className="label">Checkout email</label>
        <input
          type="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="field"
        />
      </div>

      {error ? (
        <p className="mt-4 rounded-md border border-clay/30 bg-sand px-3 py-2 text-sm text-clay">
          {error}
        </p>
      ) : null}

      <button className="btn mt-5 w-full" disabled={pending}>
        {pending ? "Looking up…" : "Track order →"}
      </button>

      <div className="mt-5 rounded-xl border border-line bg-paper p-3.5 text-xs">
        <p className="font-medium uppercase tracking-[0.14em] text-stone">
          Sample order
        </p>
        <button
          type="button"
          className="mt-1.5 font-medium text-clay underline"
          onClick={() => {
            setOrderNumber("SRV-B20491AA");
            setEmail("mira@seravia.life");
          }}
        >
          Fill SRV-B20491AA (mira@seravia.life)
        </button>
      </div>
    </form>
  );
}
