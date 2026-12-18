"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

const STATUSES = [
  "REQUESTED",
  "APPROVED",
  "REJECTED",
  "PICKUP_SCHEDULED",
  "RECEIVED",
  "REFUNDED",
  "CLOSED",
] as const;

export function ReturnStatusForm({
  id,
  status,
  adminNote,
}: {
  id: string;
  status: string;
  adminNote: string | null;
}) {
  const router = useRouter();
  const [value, setValue] = useState(status);
  const [note, setNote] = useState(adminNote ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function save() {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/returns/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        status: value,
        ...(note.trim() ? { adminNote: note.trim() } : {}),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not update this return.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="grid gap-2 sm:min-w-64">
      <select className="field" value={value} onChange={(event) => setValue(event.target.value)}>
        {STATUSES.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
      <input
        className="field"
        value={note}
        onChange={(event) => setNote(event.target.value)}
        placeholder="Admin note"
        maxLength={500}
      />
      <button type="button" className="btn" disabled={pending} onClick={() => void save()}>
        {pending ? "Saving…" : value === "REFUNDED" ? "Mark refunded" : "Update return"}
      </button>
      {error ? <p className="font-label text-label-sm text-error">{error}</p> : null}
    </div>
  );
}
