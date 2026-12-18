"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const next = params.get("next") || "/account";

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email,
        password,
      }),
    });
    const data = (await response.json()) as { error?: string; user?: { role: string } };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not continue.");
      return;
    }
    await refresh();
    if (data.user?.role === "ADMIN" && (next === "/account" || next.startsWith("/admin"))) {
      router.push("/admin");
      return;
    }
    router.push(next);
  }

  return (
    <div className="mx-auto max-w-md">
      <form
        onSubmit={onSubmit}
        className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl"
      >
        <span className="font-mono text-mono-sm text-secondary">
          {mode === "login" ? "ACCOUNT ACCESS" : "JOIN SERAVIA"}
        </span>
        <h1 className="mt-2 font-headline text-headline-md text-on-surface">
          {mode === "login" ? "Sign in" : "Create an account"}
        </h1>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          {mode === "login"
            ? "Access orders, saved formulas, addresses, and Seravia Points."
            : "Earn 5% back as Seravia Points on every order."}
        </p>

        {mode === "register" ? (
          <div className="mt-5">
            <label className="label">Full name</label>
            <input name="name" required className="field" placeholder="Your name" />
          </div>
        ) : null}

        <div className="mt-4">
          <label className="label">Email</label>
          <input
            name="email"
            type="email"
            required
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className="field"
            placeholder="you@example.com"
          />
        </div>

        <div className="mt-4">
          <div className="flex items-center justify-between">
            <label className="label">Password</label>
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              className="mb-1.5 font-label text-label-sm text-primary hover:underline"
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>
          <input
            name="password"
            type={showPassword ? "text" : "password"}
            required
            minLength={8}
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className="field"
            placeholder="Minimum 8 characters"
          />
        </div>

        {error ? (
          <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
            {error}
          </p>
        ) : null}

        <button className="btn mt-5 w-full py-3.5" disabled={pending}>
          {pending ? "Please wait…" : mode === "login" ? "Sign in →" : "Create account →"}
        </button>

        {mode === "login" ? (
          <div className="mt-5 rounded-xl border border-outline-variant bg-surface-low p-3.5">
            <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
              Quick demo accounts
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                className="rounded-md border border-outline-variant bg-surface-lowest px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
                onClick={() => {
                  setEmail("mira@seravia.life");
                  setPassword("Seravia#Care1");
                }}
              >
                Fill Customer (Mira)
              </button>
              <button
                type="button"
                className="rounded-md border border-outline-variant bg-surface-lowest px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary"
                onClick={() => {
                  setEmail("admin@seravia.life");
                  setPassword("Seravia#Admin1");
                }}
              >
                Fill Admin Desk
              </button>
            </div>
          </div>
        ) : null}

        <p className="mt-5 text-center font-body text-body-md text-on-surface-variant">
          {mode === "login" ? (
            <>
              New here?{" "}
              <Link
                href="/register"
                className="font-medium text-primary underline underline-offset-4"
              >
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link href="/login" className="font-medium text-primary underline underline-offset-4">
                Sign in
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}
