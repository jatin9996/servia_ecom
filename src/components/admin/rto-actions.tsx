"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function RtoActions({ id }: { id: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function receive() {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/shipping/rto/${id}/receive`, { method: "POST" });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not mark this RTO as received.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-3">
      <button className="btn-line" disabled={pending} onClick={() => void receive()}>
        {pending ? "Saving…" : "Mark received"}
      </button>
      {error ? <p className="mt-2 font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}
