"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function NdrActions({ id }: { id: string }) {
  const router = useRouter();
  const [comments, setComments] = useState("");
  const [address1, setAddress1] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function act(action: "re-attempt" | "return") {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/shipping/ndr/${id}/action`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action,
        comments: comments || "Updated from admin",
        ...(address1 ? { address1 } : {}),
        ...(phone ? { phone } : {}),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not update NDR.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="mt-3 space-y-2">
      <input
        className="field"
        value={comments}
        onChange={(event) => setComments(event.target.value)}
        placeholder="Customer communication or address note"
      />
      <input
        className="field"
        value={address1}
        onChange={(event) => setAddress1(event.target.value)}
        placeholder="Corrected address line"
      />
      <input
        className="field"
        value={phone}
        onChange={(event) => setPhone(event.target.value)}
        placeholder="Updated customer phone"
      />
      <div className="flex flex-wrap gap-2">
        <button className="btn-line" disabled={pending} onClick={() => void act("re-attempt")}>
          Reattempt delivery
        </button>
        <button className="btn-line" disabled={pending} onClick={() => void act("return")}>
          Initiate RTO
        </button>
      </div>
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}
