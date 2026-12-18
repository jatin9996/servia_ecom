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
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(Object.fromEntries(form.entries())),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setIsError(true);
      setMessage(data.error ?? "Could not send that.");
      return;
    }
    setMessage("Received. Our desk will reply by email within one working day.");
    event.currentTarget.reset();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl"
    >
      <span className="font-mono text-mono-sm text-secondary">SEND A NOTE</span>
      <h2 className="mt-1 font-title text-title-lg text-on-surface">Clinical care inquiry</h2>
      <label className="label mt-5">Name</label>
      <input name="name" required className="field" placeholder="Your full name" />
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label className="label">Email</label>
          <input
            name="email"
            type="email"
            required
            className="field"
            placeholder="you@example.com"
          />
        </div>
        <div>
          <label className="label">Phone (optional)</label>
          <input name="phone" className="field" placeholder="10-digit mobile" />
        </div>
      </div>
      <label className="label mt-4">Topic</label>
      <select name="topic" className="field">
        {["Order", "Ingredient question", "Routine help", "Wholesale", "Press"].map((topic) => (
          <option key={topic}>{topic}</option>
        ))}
      </select>
      <label className="label mt-4">Message</label>
      <textarea
        name="message"
        required
        className="field min-h-32"
        placeholder="Tell us your skin concern or order number…"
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
        {pending ? "Sending…" : "Submit inquiry"}
      </button>
    </form>
  );
}
