"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

function nextWorkingDay() {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  while (date.getDay() === 0) date.setDate(date.getDate() + 1);
  return date.toISOString().slice(0, 10);
}

export function NdrActions({ id }: { id: string }) {
  const router = useRouter();
  const [comments, setComments] = useState("");
  const [address1, setAddress1] = useState("");
  const [phone, setPhone] = useState("");
  const [deferredDate, setDeferredDate] = useState(nextWorkingDay);
  const [remarks, setRemarks] = useState("");
  const [proofImage, setProofImage] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function act(action: "re-attempt" | "return" | "fake-attempt") {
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
        ...(action !== "return" ? { deferredDate } : {}),
        ...(action === "fake-attempt"
          ? { remarks: remarks || comments || "Courier attempt disputed", proofImage }
          : {}),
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
      <input
        className="field"
        type="date"
        value={deferredDate}
        onChange={(event) => setDeferredDate(event.target.value)}
      />
      <input
        className="field"
        value={remarks}
        onChange={(event) => setRemarks(event.target.value)}
        placeholder="Remarks for a disputed courier attempt"
      />
      <input
        className="field"
        value={proofImage}
        onChange={(event) => setProofImage(event.target.value)}
        placeholder="Public JPEG or PNG proof URL"
      />
      <div className="flex flex-wrap gap-2">
        <button className="btn-line" disabled={pending} onClick={() => void act("re-attempt")}>
          Reattempt delivery
        </button>
        <button className="btn-line" disabled={pending} onClick={() => void act("return")}>
          Initiate RTO
        </button>
        <button className="btn-line" disabled={pending} onClick={() => void act("fake-attempt")}>
          Dispute courier attempt
        </button>
      </div>
      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}
