"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { MediaPickerButton } from "@/components/admin/media-picker-button";
import type { Offer } from "@/lib/types";

function toLocalInput(value?: Date | string | null) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
}

function payloadFromForm(form: FormData) {
  const endsAt = String(form.get("endsAt") || "");
  const couponCode = String(form.get("couponCode") || "").trim();
  const imageUrl = String(form.get("imageUrl") || "").trim();
  const subtitle = String(form.get("subtitle") || "").trim();
  return {
    title: String(form.get("title") || "").trim(),
    subtitle: subtitle || undefined,
    description: String(form.get("description") || "").trim(),
    couponCode: couponCode || undefined,
    discountType: String(form.get("discountType") || "PERCENT"),
    discountValue: Number(form.get("discountValue")),
    startsAt: new Date(String(form.get("startsAt"))).toISOString(),
    ...(endsAt ? { endsAt: new Date(endsAt).toISOString() } : {}),
    status: String(form.get("status") || "DRAFT"),
    celebrationEnabled: form.get("celebrationEnabled") === "on",
    celebrationType: String(form.get("celebrationType") || "CONFETTI"),
    popupEnabled: form.get("popupEnabled") === "on",
    displayPriority: Number(form.get("displayPriority") || 0),
    popupDelayMs: Number(form.get("popupDelayMs") || 3000),
    popupFrequency: String(form.get("popupFrequency") || "SESSION"),
    imageUrl: imageUrl || undefined,
  };
}

function PopupFields({ offer }: { offer?: Offer }) {
  const [imageUrl, setImageUrl] = useState<string | null>(offer?.imageUrl ?? null);
  return (
    <>
      <input
        name="subtitle"
        placeholder="Offer subtitle"
        className="field sm:col-span-2"
        defaultValue={offer?.subtitle ?? ""}
      />
      <div className="sm:col-span-2">
        <input type="hidden" name="imageUrl" value={imageUrl ?? ""} />
        <MediaPickerButton
          label="Promotional image (optional)"
          hint="Selected from existing media library"
          valueUrl={imageUrl}
          onSelect={(asset) => setImageUrl(asset.url)}
          onClear={() => setImageUrl(null)}
        />
      </div>
      <input
        name="displayPriority"
        type="number"
        min={0}
        max={100}
        defaultValue={offer?.displayPriority ?? 0}
        placeholder="Display priority"
        className="field"
        aria-label="Display priority"
      />
      <input
        name="popupDelayMs"
        type="number"
        min={0}
        max={15000}
        step={500}
        defaultValue={offer?.popupDelayMs ?? 3000}
        placeholder="Popup delay (ms)"
        className="field"
        aria-label="Popup delay in milliseconds"
      />
      <select
        name="popupFrequency"
        className="field"
        defaultValue={String(offer?.popupFrequency ?? "SESSION")}
      >
        <option value="SESSION">Show once per session</option>
        <option value="ONCE">Show once per browser</option>
        <option value="ALWAYS">Show until closed this session</option>
      </select>
      <label className="flex items-center gap-2 font-label text-label-sm text-on-surface">
        <input
          name="popupEnabled"
          type="checkbox"
          defaultChecked={offer ? offer.popupEnabled !== false : true}
        />
        Enable hero popup
      </label>
    </>
  );
}

export function OfferForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [formKey, setFormKey] = useState(0);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const response = await fetch("/api/admin/offers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payloadFromForm(new FormData(form))),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not save the offer.");
      return;
    }
    form.reset();
    setFormKey((k) => k + 1);
    setError("");
    router.refresh();
  }

  return (
    <form
      onSubmit={onSubmit}
      className="grid gap-3 rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-4"
    >
      <input name="title" required placeholder="Offer title" className="field" />
      <input name="couponCode" placeholder="Coupon code" className="field" />
      <select name="discountType" className="field" defaultValue="PERCENT">
        <option value="PERCENT">Percent off</option>
        <option value="FLAT">Fixed ₹ off</option>
      </select>
      <input
        name="discountValue"
        type="number"
        min={1}
        required
        placeholder="Discount value"
        className="field"
      />
      <textarea
        name="description"
        required
        placeholder="Offer description"
        className="field min-h-[72px] sm:col-span-2 lg:col-span-4"
      />
      <input name="startsAt" type="datetime-local" required className="field" aria-label="Start date" />
      <input name="endsAt" type="datetime-local" className="field" aria-label="End date" />
      <select name="status" className="field" defaultValue="DRAFT">
        <option value="DRAFT">Draft</option>
        <option value="SCHEDULED">Scheduled</option>
        <option value="PUBLISHED">Published</option>
      </select>
      <select name="celebrationType" className="field" defaultValue="CONFETTI">
        <option value="CONFETTI">Confetti</option>
        <option value="SPARKLE">Sparkle</option>
        <option value="GLOW">Glow</option>
      </select>
      <label className="flex items-center gap-2 font-label text-label-sm text-on-surface">
        <input name="celebrationEnabled" type="checkbox" defaultChecked />
        Celebration after coupon copy
      </label>
      <PopupFields key={formKey} />
      <button className="btn">Save offer</button>
      {error ? (
        <p className="font-body text-body-md text-error sm:col-span-2 lg:col-span-4">{error}</p>
      ) : null}
    </form>
  );
}

export function OfferEditor({ offer }: { offer: Offer }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [open, setOpen] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const body = payloadFromForm(new FormData(event.currentTarget));
    const response = await fetch(`/api/admin/offers/${offer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        couponCode: body.couponCode ?? null,
        endsAt: body.endsAt ?? null,
        subtitle: body.subtitle ?? null,
        imageUrl: body.imageUrl ?? null,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) {
      setError(data.error ?? "Could not update the offer.");
      return;
    }
    setError("");
    setOpen(false);
    router.refresh();
  }

  async function setStatus(status: string) {
    await fetch(`/api/admin/offers/${offer.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className="rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 font-label text-label-sm text-on-surface"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? "Close" : "Edit"}
        </button>
        {offer.status !== "PUBLISHED" ? (
          <button
            type="button"
            className="rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 font-label text-label-sm text-on-surface"
            onClick={() => void setStatus("PUBLISHED")}
          >
            Publish
          </button>
        ) : (
          <button
            type="button"
            className="rounded-md border border-outline-variant bg-surface-low px-3 py-1.5 font-label text-label-sm text-on-surface"
            onClick={() => void setStatus("DRAFT")}
          >
            Unpublish
          </button>
        )}
      </div>
      {open ? (
        <form onSubmit={onSubmit} className="grid gap-3 sm:grid-cols-2">
          <input name="title" required defaultValue={offer.title} className="field" />
          <input
            name="couponCode"
            defaultValue={offer.couponCode ?? ""}
            placeholder="Coupon code"
            className="field"
          />
          <select name="discountType" className="field" defaultValue={String(offer.discountType)}>
            <option value="PERCENT">Percent off</option>
            <option value="FLAT">Fixed ₹ off</option>
          </select>
          <input
            name="discountValue"
            type="number"
            min={1}
            required
            defaultValue={offer.discountValue}
            className="field"
          />
          <textarea
            name="description"
            required
            defaultValue={offer.description}
            className="field min-h-[72px] sm:col-span-2"
          />
          <input
            name="startsAt"
            type="datetime-local"
            required
            defaultValue={toLocalInput(offer.startsAt)}
            className="field"
          />
          <input
            name="endsAt"
            type="datetime-local"
            defaultValue={toLocalInput(offer.endsAt)}
            className="field"
          />
          <select name="status" className="field" defaultValue={String(offer.status ?? "DRAFT")}>
            <option value="DRAFT">Draft</option>
            <option value="SCHEDULED">Scheduled</option>
            <option value="PUBLISHED">Published</option>
            <option value="EXPIRED">Expired</option>
          </select>
          <select
            name="celebrationType"
            className="field"
            defaultValue={String(offer.celebrationType)}
          >
            <option value="CONFETTI">Confetti</option>
            <option value="SPARKLE">Sparkle</option>
            <option value="GLOW">Glow</option>
          </select>
          <label className="flex items-center gap-2 font-label text-label-sm text-on-surface">
            <input
              name="celebrationEnabled"
              type="checkbox"
              defaultChecked={offer.celebrationEnabled}
            />
            Celebration after coupon copy
          </label>
          <PopupFields offer={offer} />
          <button className="btn">Update offer</button>
          {error ? <p className="font-body text-body-md text-error sm:col-span-2">{error}</p> : null}
        </form>
      ) : null}
    </div>
  );
}
