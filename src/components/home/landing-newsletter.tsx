"use client";

import { useState } from "react";

export function LandingNewsletter({ idPrefix = "newsletter" }: { idPrefix?: string }) {
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    setIsError(false);
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim();
    const response = await fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Newsletter",
        email,
        topic: "Newsletter",
        message:
          "Please add me to the Seravia Lifesciences community for new launches, skincare insights, product updates and exclusive offers.",
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setIsError(true);
      setMessage(data.error ?? "Could not subscribe right now.");
      return;
    }
    setMessage("Welcome to the Seravia community. We will be in touch.");
    event.currentTarget.reset();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="mt-6 flex w-full max-w-xl flex-col gap-3 sm:flex-row sm:items-stretch"
    >
      <label className="sr-only" htmlFor={`${idPrefix}-email`}>
        Email address
      </label>
      <input
        id={`${idPrefix}-email`}
        name="email"
        type="email"
        required
        className="field flex-1"
        placeholder="Enter your email address"
        autoComplete="email"
      />
      <button
        type="submit"
        disabled={pending}
        className="btn shrink-0 disabled:opacity-70"
      >
        {pending ? "Joining…" : "Subscribe"}
      </button>
      {message ? (
        <p
          className={`font-label text-label-sm sm:basis-full ${
            isError ? "text-error" : "text-success"
          }`}
          role="status"
        >
          {message}
        </p>
      ) : null}
    </form>
  );
}
