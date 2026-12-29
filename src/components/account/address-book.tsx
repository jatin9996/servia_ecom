"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { STATES } from "@/lib/catalog";
import type { Address } from "@/lib/types";

export function AddressBook({ initial }: { initial: Address[] }) {
  const router = useRouter();
  const [addresses, setAddresses] = useState(initial);
  const [open, setOpen] = useState(initial.length === 0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [editing, setEditing] = useState<Address | null>(null);

  async function reload() {
    const response = await fetch("/api/account/addresses");
    const data = (await response.json()) as Address[] | { error?: string };
    if (response.ok && Array.isArray(data)) setAddresses(data);
    router.refresh();
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    setPending(true);
    setError("");
    const form = new FormData(formElement);
    const line2 = String(form.get("line2") ?? "").trim();
    const response = await fetch("/api/account/addresses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.get("fullName"),
        phone: form.get("phone"),
        line1: form.get("line1"),
        ...(line2 ? { line2 } : {}),
        city: form.get("city"),
        state: form.get("state"),
        pincode: form.get("pincode"),
        isDefault: form.get("isDefault") === "on",
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not save the address.");
      return;
    }
    formElement.reset();
    setOpen(false);
    await reload();
  }

  async function onEdit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    setPending(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const line2 = String(form.get("line2") ?? "").trim();
    const response = await fetch(`/api/account/addresses/${editing.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: form.get("fullName"),
        phone: form.get("phone"),
        line1: form.get("line1"),
        line2,
        city: form.get("city"),
        state: form.get("state"),
        pincode: form.get("pincode"),
      }),
    });
    const data = (await response.json()) as { error?: string };
    setPending(false);
    if (!response.ok) {
      setError(data.error ?? "Could not update the address.");
      return;
    }
    setEditing(null);
    await reload();
  }

  async function setDefault(id: string) {
    setError("");
    const response = await fetch(`/api/account/addresses/${id}/default`, {
      method: "POST",
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not update the default address.");
      return;
    }
    await reload();
  }

  async function remove(id: string) {
    setError("");
    const response = await fetch(`/api/account/addresses/${id}`, {
      method: "DELETE",
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not remove the address.");
      return;
    }
    await reload();
  }

  return (
    <section className="rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-headline text-headline-md text-on-surface">Address book</h2>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Saved addresses are offered at checkout. One address stays the default.
          </p>
        </div>
        <button type="button" className="btn-line" onClick={() => setOpen((value) => !value)}>
          {open ? "Close" : "Add address"}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {addresses.length === 0 ? (
          <p className="font-body text-body-md text-on-surface-variant">No saved addresses yet.</p>
        ) : null}
        {addresses.map((address) => (
          <div
            key={address.id}
            className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-outline-variant bg-surface-low p-3"
          >
            <div className="font-body text-body-md text-on-surface">
              <p className="font-title text-title-md">
                {address.fullName}
                {address.isDefault ? (
                  <span className="ml-2 rounded-full bg-primary px-2 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary-on">
                    Default
                  </span>
                ) : null}
              </p>
              <p className="text-on-surface-variant">
                {address.line1}
                {address.line2 ? `, ${address.line2}` : ""}
              </p>
              <p className="text-on-surface-variant">
                {address.city}, {address.state} {address.pincode}
              </p>
              <p className="text-on-surface-variant">{address.phone}</p>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                className="btn-line"
                onClick={() => {
                  setOpen(false);
                  setEditing(address);
                }}
              >
                Edit
              </button>
              {address.isDefault ? null : (
                <button
                  type="button"
                  className="btn-line"
                  onClick={() => void setDefault(address.id)}
                >
                  Set default
                </button>
              )}
              <button
                type="button"
                className="rounded-md border border-outline-variant px-3 py-1.5 font-label text-label-sm text-error"
                onClick={() => void remove(address.id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing ? (
        <form onSubmit={onEdit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input name="fullName" required minLength={2} defaultValue={editing.fullName} className="field" />
          </div>
          <div>
            <label className="label">Mobile</label>
            <input
              name="phone"
              required
              pattern="[6-9][0-9]{9}"
              inputMode="numeric"
              defaultValue={editing.phone}
              className="field"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address line 1</label>
            <input name="line1" required minLength={4} defaultValue={editing.line1} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address line 2</label>
            <input name="line2" defaultValue={editing.line2 ?? ""} className="field" />
          </div>
          <div>
            <label className="label">City</label>
            <input name="city" required minLength={2} defaultValue={editing.city} className="field" />
          </div>
          <div>
            <label className="label">State</label>
            <select name="state" className="field" defaultValue={editing.state}>
              {STATES.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Pincode</label>
            <input name="pincode" required pattern="\d{6}" inputMode="numeric" defaultValue={editing.pincode} className="field" />
          </div>
          <div className="flex gap-2 self-end">
            <button className="btn" disabled={pending}>
              {pending ? "Saving…" : "Update address"}
            </button>
            <button type="button" className="btn-line" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : null}

      {open ? (
        <form onSubmit={onSubmit} className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Full name</label>
            <input name="fullName" required minLength={2} className="field" />
          </div>
          <div>
            <label className="label">Mobile</label>
            <input
              name="phone"
              required
              pattern="[6-9][0-9]{9}"
              inputMode="numeric"
              className="field"
              placeholder="10-digit mobile"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address line 1</label>
            <input name="line1" required minLength={4} className="field" />
          </div>
          <div className="sm:col-span-2">
            <label className="label">Address line 2</label>
            <input name="line2" className="field" />
          </div>
          <div>
            <label className="label">City</label>
            <input name="city" required minLength={2} className="field" />
          </div>
          <div>
            <label className="label">State</label>
            <select name="state" className="field" defaultValue="Karnataka">
              {STATES.map((state) => (
                <option key={state}>{state}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Pincode</label>
            <input name="pincode" required pattern="\d{6}" inputMode="numeric" className="field" />
          </div>
          <label className="flex items-center gap-2 self-end font-label text-label-sm text-on-surface">
            <input type="checkbox" name="isDefault" />
            Make default
          </label>
          <div className="sm:col-span-2">
            <button className="btn" disabled={pending}>
              {pending ? "Saving…" : "Save address"}
            </button>
          </div>
        </form>
      ) : null}

      {error ? (
        <p className="mt-3 font-body text-body-md text-error">{error}</p>
      ) : null}
    </section>
  );
}
