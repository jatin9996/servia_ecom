"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/components/auth/auth-context";

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const params = useSearchParams();
  const { refresh } = useAuth();
  const [tab, setTab] = useState<"password" | "otp">("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const next = params.get("next") || "/account";

  function finish(role?: string) {
    if (role === "ADMIN" && (next === "/account" || next.startsWith("/admin"))) {
      router.push("/admin");
      return;
    }
    router.push(next);
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
    const response = await fetch(mode === "login" ? "/api/auth/login" : "/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = (await response.json()) as { error?: string; user?: { role: string } };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not continue.");
      return;
    }
    await refresh();
    finish(data.user?.role);
  }

  async function requestOtp() {
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not send the OTP.");
      return;
    }
    setOtpSent(true);
  }

  async function verifyOtp(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    const response = await fetch("/api/auth/otp/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, code }),
    });
    const data = (await response.json()) as { error?: string; user?: { role: string } };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not verify the OTP.");
      return;
    }
    await refresh();
    finish(data.user?.role);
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
          <form onSubmit={verifyOtp} className="mt-4">
            <label className="label">Mobile number</label>
            <input
              required
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              pattern="[6-9][0-9]{9}"
              inputMode="numeric"
              className="field"
              placeholder="10-digit mobile"
            />
            <button
              type="button"
              className="btn-line mt-3"
              disabled={pending || !/^[6-9]\d{9}$/.test(phone)}
              onClick={() => void requestOtp()}
            >
              {otpSent ? "Resend OTP" : "Send OTP"}
            </button>
            {otpSent ? (
              <>
                <p className="mt-3 font-label text-label-sm text-on-surface-variant">
                  Simulated OTP. The code is stored under Admin → Notifications and in the Nest log.
                  It is valid for 5 minutes.
                </p>
                <label className="label mt-3">6-digit code</label>
                <input
                  required
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  pattern="\d{6}"
                  inputMode="numeric"
                  className="field"
                  placeholder="000000"
                />
              </>
            ) : null}
            {error ? (
              <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
                {error}
              </p>
            ) : null}
            <button className="btn mt-5 w-full py-3.5" disabled={pending || !otpSent}>
              {pending ? "Please wait…" : "Verify and sign in →"}
            </button>
          </form>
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

        {mode === "login" && tab === "password" ? (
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
