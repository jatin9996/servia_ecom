"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/forgot-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });
    const data = (await response.json()) as { error?: string; message?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not start a reset.");
      return;
    }
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6">
      <h1 className="font-headline text-headline-md text-on-surface">Forgot password</h1>
      <p className="mt-2 font-body text-body-md text-on-surface-variant">
        Enter the email on your account. If it is registered, we will send a reset link.
      </p>
      {done ? (
        <p className="mt-5 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-body text-body-md">
          If that email is registered, a reset link is on the way.
        </p>
      ) : (
        <form className="mt-5" onSubmit={onSubmit}>
          <label className="label">Email</label>
          <input
            className="field"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="you@example.com"
          />
          {error ? (
            <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
              {error}
            </p>
          ) : null}
          <button className="btn mt-5 w-full py-3.5" disabled={pending}>
            {pending ? "Please wait…" : "Send reset link"}
          </button>
        </form>
      )}
      <p className="mt-5 text-center font-body text-body-md text-on-surface-variant">
        <Link href="/login" className="font-medium text-primary underline underline-offset-4">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const params = useSearchParams();
  const token = params.get("token") ?? "";
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, password }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not update the password.");
      return;
    }
    router.push("/login");
  }

  return (
    <div className="mx-auto max-w-md rounded-xl border border-outline-variant bg-surface-lowest p-6">
      <h1 className="font-headline text-headline-md text-on-surface">Reset password</h1>
      <p className="mt-2 font-body text-body-md text-on-surface-variant">
        Choose a new password with at least 8 characters, including a letter and a number.
      </p>
      <form className="mt-5" onSubmit={onSubmit}>
        <label className="label">New password</label>
        <input
          className="field"
          type="password"
          required
          minLength={8}
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
        {error ? (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
            {error}
          </p>
        ) : null}
        <button className="btn mt-5 w-full py-3.5" disabled={pending || !token}>
          {pending ? "Please wait…" : "Update password"}
        </button>
      </form>
    </div>
  );
}
