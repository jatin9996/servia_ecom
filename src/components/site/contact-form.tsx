"use client";

import { useState } from "react";

export function ContactForm() {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setIsError(false);
    const form = new FormData(event.currentTarget);
    const orderNumber = String(form.get("orderNumber") ?? "").trim();
    const topic = String(form.get("topic") ?? "General");
    const bodyMessage = String(form.get("message") ?? "");
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone") || undefined,
        topic: orderNumber ? `${topic} · Order ${orderNumber}` : topic,
        message: bodyMessage,
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setIsError(true);
      setMessage(data.error ?? "We couldn't submit your message. Please check your details and try again.");
      return;
    }
    setMessage(
      "Thank you for contacting Seravia Lifesciences. Your message has been received. Our team will get back to you as soon as possible.",
    );
    event.currentTarget.reset();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl"
    >
      <span className="font-mono text-mono-sm text-secondary">GET IN TOUCH</span>
      <h2 className="mt-1 font-title text-title-lg text-on-surface">Send us a message.</h2>
      <label className="label mt-5">Full name</label>
      <input name="name" required className="field" placeholder="Your full name" />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Email address</label>
          <input
            name="email"
            type="email"
            required
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="label">Phone number (optional)</label>
          <input name="phone" className="field" placeholder="10-digit mobile" />
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Order number (optional)</label>
          <input name="orderNumber" className="field" placeholder="e.g. SRV-1001" />
        </div>
        <div>
          <label className="label">Subject</label>
          <select name="topic" className="field">
            {["Order", "Product question", "Routine help", "Returns", "Wholesale", "Press", "Other"].map(
              (topic) => (
                <option key={topic}>{topic}</option>
              ),
            )}
          </select>
        </div>
      </div>
      <label className="label mt-4">Your message</label>
      <textarea
        name="message"
        required
        className="field min-h-32"
        placeholder="Tell us how we can help…"
      />
      {message ? (
        <p
          className={`mt-3 font-label text-label-sm ${
            isError ? "text-error" : "text-success"
          }`}
        >
          {message}
        </p>
      ) : null}
      <button className="btn mt-5 w-full" disabled={pending}>
        {pending ? "Sending…" : "Submit message"}
      </button>
    </form>
  );
}
