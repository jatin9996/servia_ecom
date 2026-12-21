"use client";

import { useEffect, useState } from "react";
import {
  confirmFirebaseOtp,
  loadPhoneAuthConfig,
  resetFirebaseOtp,
  sendFirebaseOtp,
  type PhoneAuthConfig,
} from "@/lib/firebase-client";

type PhoneAuthPanelProps = {
  submitLabel: string;
  onVerified: (idToken: string) => Promise<void>;
};

export function PhoneAuthPanel({ submitLabel, onVerified }: PhoneAuthPanelProps) {
  const [config, setConfig] = useState<PhoneAuthConfig | null>(null);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [testCode, setTestCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  useEffect(() => {
    void loadPhoneAuthConfig()
      .then(setConfig)
      .catch((err: unknown) => {
        setError(err instanceof Error ? err.message : "Could not load phone authentication.");
      });
    return () => resetFirebaseOtp();
  }, []);

  async function requestSimulatedOtp() {
    const response = await fetch("/api/auth/otp/request", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) throw new Error(data.error ?? "Could not send the OTP.");
  }

  async function requestFirebaseOtp() {
    if (!config?.firebase) {
      throw new Error("Firebase phone authentication is not configured yet.");
    }
    await sendFirebaseOtp(config.firebase, phone, "firebase-recaptcha");
    if (config.mode === "test") {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const response = await fetch(`/api/auth/otp/test-code?phone=${phone}`);
      const data = (await response.json()) as { code?: string | null; error?: string };
      if (response.ok && data.code) setTestCode(data.code);
    }
  }

  async function requestOtp() {
    setPending(true);
    setError("");
    setTestCode("");
    try {
      if (!config) throw new Error("Phone authentication is still loading.");
      if (config.provider === "firebase") await requestFirebaseOtp();
      else await requestSimulatedOtp();
      setOtpSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not send the OTP.");
    } finally {
      setPending(false);
    }
  }

  async function verify(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError("");
    try {
      if (!config) throw new Error("Phone authentication is still loading.");
      if (config.provider === "firebase") {
        const idToken = await confirmFirebaseOtp(code);
        await onVerified(idToken);
        return;
      }
      const response = await fetch("/api/auth/otp/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "Could not verify the OTP.");
      await onVerified("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify the OTP.");
    } finally {
      setPending(false);
    }
  }

  const firebase = config?.provider === "firebase";

  return (
    <form onSubmit={verify} className="mt-4">
      <div id="firebase-recaptcha" />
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
        disabled={pending || !/^[6-9]\d{9}$/.test(phone) || !config}
        onClick={() => void requestOtp()}
      >
        {otpSent ? "Resend OTP" : "Send OTP"}
      </button>
      {otpSent ? (
        <>
          <p className="mt-3 font-label text-label-sm text-on-surface-variant">
            {firebase
              ? config?.mode === "test"
                ? "Firebase test mode. No SMS is sent. Use the emulator code below; it is valid for a few minutes."
                : "Enter the 6-digit code sent by Firebase to this mobile number."
              : "Simulated OTP. The code is stored under Admin → Notifications. It is valid for 5 minutes."}
          </p>
          {testCode ? (
            <p className="mt-2 rounded-md border border-outline-variant bg-surface-low px-3 py-2 font-mono text-mono-md text-on-surface">
              Test OTP: {testCode}
            </p>
          ) : null}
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
        {pending ? "Please wait…" : submitLabel}
      </button>
    </form>
  );
}
