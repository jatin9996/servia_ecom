"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CreateShipment({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function create() {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/shipping/orders/${orderId}/create`, {
      method: "POST",
    });
    const data = (await response.json()) as { error?: string; awb?: string | null };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not create the shipment.");
      return;
    }
    router.refresh();
  }

  return (
    <div>
      <button type="button" className="btn" disabled={pending} onClick={() => void create()}>
        {pending ? "Creating…" : "Create shipment"}
      </button>
      {error ? <p className="mt-2 font-body text-body-md text-error">{error}</p> : null}
    </div>
  );
}

export function AdvanceShipment({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const locked = status === "DELIVERED" || status === "CANCELLED";

  async function advance() {
    setPending(true);
    setError("");
    const response = await fetch(`/api/admin/shipping/shipments/${id}/advance`, {
      method: "POST",
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not advance this shipment.");
      return;
    }
    router.refresh();
  }

  return (
    <div className="text-right">
      <button type="button" className="btn-line" disabled={pending || locked} onClick={() => void advance()}>
        {locked ? status : pending ? "Advancing…" : "Advance"}
      </button>
      {error ? <p className="mt-1 font-label text-label-sm text-error">{error}</p> : null}
    </div>
  );
}
