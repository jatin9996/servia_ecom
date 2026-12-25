"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export function TrackOrderForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setPending(true);
    setError("");

    const response = await fetch("/api/orders/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        orderNumber,
        ...(token.trim() ? { token: token.trim() } : { email }),
      }),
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

    const query = token.trim()
      ? `token=${encodeURIComponent(token.trim())}`
      : `email=${encodeURIComponent(email.trim())}`;
    router.push(`/order/${data.orderNumber}?${query}`);
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl"
    >
      <span className="font-mono text-mono-sm text-secondary">ORDER LOOKUP</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">Track your order</h1>
      <p className="mt-2 font-body text-body-md text-on-surface-variant">
        Enter the order number and the access code from checkout. Older orders can still use the checkout email.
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
        <label className="label">Access code</label>
        <input
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="From your order confirmation"
          className="field"
        />
      </div>

      <div className="mt-4">
        <label className="label">Checkout email, for older orders</label>
        <input
          type="email"
          required={!token.trim()}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="you@example.com"
          className="field"
        />
      </div>

      {error ? (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
          {error}
        </p>
      ) : null}

      <button className="btn mt-5 w-full" disabled={pending}>
        {pending ? "Looking up…" : "Track order →"}
      </button>

      <p className="mt-5 text-center font-label text-label-sm text-on-surface-variant">
        Signed in?{" "}
        <Link href="/account" className="text-primary underline underline-offset-4">
          View orders in your account
        </Link>
      </p>
    </form>
  );
}
