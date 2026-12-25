"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";
import { PhoneAuthPanel } from "@/components/auth/phone-auth";
import { sanitizeNextPath } from "@/lib/auth-redirect";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const submittingRef = useRef(false);
  const [tab, setTab] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const rawNext = params.get("next");

  function finish(role?: string) {
    router.push(sanitizeNextPath(rawNext, role));
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    submittingRef.current = true;
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const payload =
      mode === "login"
        ? { email, password }
        : {
            name: String(form.get("name") ?? "").trim(),
            email,
            password,
          };
    try {
      const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        created?: boolean;
        user?: { role: string } | null;
      } | null;
      if (!response.ok || !data) {
        setError(data?.error ?? "Could not continue.");
        return;
      }
      if (mode === "register" && !data.user) {
        setError("If that email is new, the account is ready. If you already have an account, sign in.");
        return;
      }
      await refresh();
      finish(data.user?.role);
    } catch {
      setError("Network error. Please try again.");
    } finally {
      submittingRef.current = false;
      setPending(false);
    }
  }

  async function finishPhoneLogin(idToken: string) {
    if (submittingRef.current) return;
    submittingRef.current = true;
    try {
      if (!idToken) {
        await refresh();
        finish();
        return;
      }
      const response = await fetch("/api/auth/otp/firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
        user?: { role: string };
      } | null;
      if (!response.ok || !data) {
        throw new Error(data?.error ?? "Could not verify the OTP.");
      }
      await refresh();
      finish(data.user?.role);
    } finally {
      submittingRef.current = false;
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl">
        <span className="font-mono text-mono-sm text-secondary">
          {mode === "login" ? "WELCOME BACK" : "JOIN SERAVIA"}
        </span>
        <h1 className="mt-2 font-headline text-headline-md text-on-surface">
          {mode === "login" ? "Welcome back to Seravia." : "Begin your Seravia journey."}
        </h1>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          {mode === "login"
            ? "Access orders, wishlist, addresses, and Seravia Points."
            : "Create an account to track orders and earn Seravia Points on every purchase."}
        </p>

        {mode === "login" ? (
          <div className="mt-5 grid grid-cols-2 gap-2">
            {(
              [
                ["password", "Email"],
                ["otp", "Login with OTP"],
              ] as const
            ).map(([value, label]) => (
              <button
                key={value}
                type="button"
                onClick={() => {
                  setTab(value);
                  setError("");
                }}
                className={`rounded-md border px-3 py-2 font-label text-label-sm ${
                  tab === value
                    ? "border-primary bg-primary text-primary-on"
                    : "border-outline-variant bg-surface-low text-on-surface"
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        ) : null}

        {mode === "login" && tab === "otp" ? (
          <PhoneAuthPanel
            submitLabel="Verify and sign in →"
            onVerified={finishPhoneLogin}
          />
        ) : (
          <form onSubmit={onSubmit}>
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
            <div className="mb-1.5 flex items-center gap-3">
              {mode === "login" ? (
                <Link
                  href="/forgot-password"
                  className="font-label text-label-sm text-primary hover:underline"
                >
                  Forgot password?
                </Link>
              ) : null}
              <button
                type="button"
                onClick={() => setShowPassword((value) => !value)}
                className="font-label text-label-sm text-primary hover:underline"
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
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

        {mode === "login" && tab === "password" ? (
          <div className="mt-5 rounded-xl border border-outline-variant bg-surface-low p-3.5">
            <p className="font-mono text-mono-sm uppercase text-on-surface-variant">
              Quick demo accounts
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button
                type="button"
                disabled={pending}
                className="rounded-md border border-outline-variant bg-surface-lowest px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary disabled:opacity-50"
                onClick={() => {
                  setEmail("mira@seravia.life");
                  setPassword("Seravia#Care1");
                }}
              >
                Fill Customer (Mira)
              </button>
              <button
                type="button"
                disabled={pending}
                className="rounded-md border border-outline-variant bg-surface-lowest px-2.5 py-1.5 font-label text-label-sm text-on-surface hover:border-primary disabled:opacity-50"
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

          </form>
        )}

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
      </div>
    </div>
  );
}
