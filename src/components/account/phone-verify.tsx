"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PhoneAuthPanel } from "@/components/auth/phone-auth";

export function PhoneVerify({
  phone,
  phoneVerified,
}: {
  phone: string | null;
  phoneVerified: boolean;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [done, setDone] = useState(phoneVerified);
  const [verifiedPhone, setVerifiedPhone] = useState(phone);

  async function onVerified(idToken: string) {
    if (!idToken) {
      setError("Phone verification now uses Firebase.");
      return;
    }
    const response = await fetch("/api/auth/phone/verify", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken }),
    });
    const data = (await response.json()) as {
      error?: string;
      user?: { phone?: string | null };
    };
    if (!response.ok) {
      setError(data.error ?? "Could not verify this phone.");
      return;
    }
    setVerifiedPhone(data.user?.phone ?? verifiedPhone);
    setDone(true);
    router.refresh();
  }

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl">
      <p className="font-mono text-mono-sm text-secondary">PHONE VERIFICATION</p>
      <h2 className="mt-2 font-headline text-headline-md text-on-surface">
        {done ? "Mobile number verified" : "Verify your mobile number"}
      </h2>
      <p className="mt-1.5 font-body text-body-md text-on-surface-variant">
        {done
          ? `${verifiedPhone ?? "Your mobile"} is verified with Firebase Authentication.`
          : "Confirm a 10-digit Indian mobile with a Firebase OTP. This stays in test mode until you add live Firebase credentials."}
      </p>
      {done ? null : <PhoneAuthPanel submitLabel="Verify phone →" onVerified={onVerified} />}
      {error ? (
        <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3 py-2 font-body text-body-md text-error">
          {error}
        </p>
      ) : null}
    </section>
  );
}
