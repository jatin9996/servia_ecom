"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { StoreSettings } from "@/lib/types";

type Tab = "business" | "contact" | "social" | "shipping" | "visibility";

const TABS: Array<{ id: Tab; label: string }> = [
  { id: "business", label: "Business Information" },
  { id: "contact", label: "Contact Information" },
  { id: "social", label: "Social Media" },
  { id: "shipping", label: "Shipping Settings" },
  { id: "visibility", label: "Homepage Visibility" },
];

export function StoreSettingsForm({ initial }: { initial: StoreSettings }) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("business");
  const [form, setForm] = useState({
    brandName: initial.brandName ?? "",
    legalName: initial.legalName ?? "",
    registeredAddress: initial.registeredAddress ?? "",
    gstin: initial.gstin ?? "",
    supportEmail: initial.supportEmail ?? "",
    supportPhone: initial.supportPhone ?? "",
    whatsappNumber: initial.whatsappNumber ?? "",
    supportHours: initial.supportHours ?? "",
    instagramUrl: initial.instagramUrl ?? "",
    facebookUrl: initial.facebookUrl ?? "",
    youtubeUrl: initial.youtubeUrl ?? "",
    linkedinUrl: initial.linkedinUrl ?? "",
    freeShippingThreshold:
      initial.freeShippingThreshold != null ? String(initial.freeShippingThreshold) : "",
    flatShippingFee: initial.flatShippingFee != null ? String(initial.flatShippingFee) : "",
    showAnnouncementBar: initial.showAnnouncementBar,
    showProductsSection: initial.showProductsSection,
    showCombosSection: initial.showCombosSection,
    showIngredientsSection: initial.showIngredientsSection,
    showPromoSection: initial.showPromoSection,
    showGallerySection: initial.showGallerySection,
    showNewsletterSection: initial.showNewsletterSection,
  });
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);

  function setField<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((cur) => ({ ...cur, [key]: value }));
    setDirty(true);
    setMessage("");
    setError("");
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const payload = {
        brandName: form.brandName.trim() || null,
        legalName: form.legalName.trim() || null,
        registeredAddress: form.registeredAddress.trim() || null,
        gstin: form.gstin.trim().toUpperCase() || null,
        supportEmail: form.supportEmail.trim() || null,
        supportPhone: form.supportPhone.trim() || null,
        whatsappNumber: form.whatsappNumber.trim() || null,
        supportHours: form.supportHours.trim() || null,
        instagramUrl: form.instagramUrl.trim() || null,
        facebookUrl: form.facebookUrl.trim() || null,
        youtubeUrl: form.youtubeUrl.trim() || null,
        linkedinUrl: form.linkedinUrl.trim() || null,
        freeShippingThreshold:
          form.freeShippingThreshold.trim() !== ""
            ? Number(form.freeShippingThreshold)
            : null,
        flatShippingFee:
          form.flatShippingFee.trim() !== "" ? Number(form.flatShippingFee) : null,
        showAnnouncementBar: form.showAnnouncementBar,
        showProductsSection: form.showProductsSection,
        showCombosSection: form.showCombosSection,
        showIngredientsSection: form.showIngredientsSection,
        showPromoSection: form.showPromoSection,
        showGallerySection: form.showGallerySection,
        showNewsletterSection: form.showNewsletterSection,
      };
      const res = await fetch("/api/admin/store-settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json().catch(() => null)) as { error?: string } | null;
      if (!res.ok) {
        setError(json?.error || "Could not save store settings.");
        return;
      }
      setDirty(false);
      setMessage("Store settings saved. Storefront reflects changes on refresh.");
      router.refresh();
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex max-w-4xl flex-col gap-6">
      <div className="flex flex-wrap gap-2 border-b border-outline-variant pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-full px-4 py-1.5 font-label text-label-sm transition-colors ${
              tab === t.id
                ? "bg-primary text-primary-on"
                : "border border-outline-variant bg-surface-lowest text-on-surface-variant hover:text-on-surface"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
          {error}
        </div>
      ) : null}
      {message ? (
        <div className="rounded border border-primary bg-primary/10 px-4 py-3 text-body-sm text-primary">
          {message}
        </div>
      ) : null}
      {dirty && !message ? (
        <p className="font-mono text-mono-sm text-secondary">You have unsaved changes.</p>
      ) : null}

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-6">
        {tab === "business" && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Brand name</span>
              <input
                className="field"
                value={form.brandName}
                onChange={(e) => setField("brandName", e.target.value)}
                placeholder="Seravia Lifesciences"
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Legal company name</span>
              <input
                className="field"
                value={form.legalName}
                onChange={(e) => setField("legalName", e.target.value)}
                placeholder="Optional legal entity name"
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm md:col-span-2">
              <span className="font-medium">Registered business address</span>
              <textarea
                className="field min-h-20"
                value={form.registeredAddress}
                onChange={(e) => setField("registeredAddress", e.target.value)}
                placeholder="Leave blank until confirmed. Separate from warehouse pickup address."
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">GSTIN (15 chars)</span>
              <input
                className="field font-mono uppercase"
                value={form.gstin}
                maxLength={15}
                onChange={(e) => setField("gstin", e.target.value.toUpperCase())}
                placeholder="Optional"
              />
            </label>
          </div>
        )}

        {tab === "contact" && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Customer support email</span>
              <input
                type="email"
                className="field"
                value={form.supportEmail}
                onChange={(e) => setField("supportEmail", e.target.value)}
                placeholder="Leave blank to clear"
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Support hours</span>
              <input
                className="field"
                value={form.supportHours}
                onChange={(e) => setField("supportHours", e.target.value)}
                placeholder="e.g. Weekdays, 10:00–18:00 IST"
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Customer support phone</span>
              <input
                className="field"
                value={form.supportPhone}
                onChange={(e) => setField("supportPhone", e.target.value)}
                placeholder="+91 ..."
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">WhatsApp number</span>
              <input
                className="field"
                value={form.whatsappNumber}
                onChange={(e) => setField("whatsappNumber", e.target.value)}
                placeholder="+91 ..."
              />
            </label>
          </div>
        )}

        {tab === "social" && (
          <div className="grid gap-4 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Instagram URL</span>
              <input
                type="url"
                className="field"
                value={form.instagramUrl}
                onChange={(e) => setField("instagramUrl", e.target.value)}
                placeholder="https://instagram.com/..."
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Facebook URL</span>
              <input
                type="url"
                className="field"
                value={form.facebookUrl}
                onChange={(e) => setField("facebookUrl", e.target.value)}
                placeholder="https://facebook.com/..."
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">YouTube URL</span>
              <input
                type="url"
                className="field"
                value={form.youtubeUrl}
                onChange={(e) => setField("youtubeUrl", e.target.value)}
                placeholder="https://youtube.com/..."
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">LinkedIn URL</span>
              <input
                type="url"
                className="field"
                value={form.linkedinUrl}
                onChange={(e) => setField("linkedinUrl", e.target.value)}
                placeholder="https://linkedin.com/..."
              />
            </label>
          </div>
        )}

        {tab === "shipping" && (
          <div className="grid gap-4 md:grid-cols-2">
            <p className="text-body-sm text-on-surface-variant md:col-span-2">
              Controls the authoritative checkout flat shipping fee and free-shipping threshold.
              Leave blank to use existing system defaults (₹{initial.effectiveFreeShippingThreshold} threshold,
              ₹{initial.effectiveFlatShippingFee} flat fee). Warehouse pickup address is managed separately under Shipping &amp; Logistics.
            </p>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Free shipping threshold (₹)</span>
              <input
                type="number"
                min={0}
                step={1}
                className="field"
                value={form.freeShippingThreshold}
                onChange={(e) => setField("freeShippingThreshold", e.target.value)}
                placeholder={`Default: ${initial.effectiveFreeShippingThreshold}`}
              />
            </label>
            <label className="flex flex-col gap-1 text-body-sm">
              <span className="font-medium">Flat shipping fee (₹)</span>
              <input
                type="number"
                min={0}
                step={1}
                className="field"
                value={form.flatShippingFee}
                onChange={(e) => setField("flatShippingFee", e.target.value)}
                placeholder={`Default: ${initial.effectiveFlatShippingFee}`}
              />
            </label>
          </div>
        )}

        {tab === "visibility" && (
          <div className="grid gap-3 sm:grid-cols-2">
            <p className="text-body-sm text-on-surface-variant sm:col-span-2">
              Sections only render when enabled AND required genuine content exists.
            </p>
            {(
              [
                ["showAnnouncementBar", "Announcement bar (active offers only)"],
                ["showProductsSection", "Featured products / catalog"],
                ["showCombosSection", "Exclusive skincare combos"],
                ["showIngredientsSection", "Named actives / ingredients"],
                ["showPromoSection", "Mid-page promo banner"],
                ["showGallerySection", "Brand imagery gallery"],
                ["showNewsletterSection", "Newsletter signup section"],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-3 rounded border border-outline-variant bg-surface-low px-4 py-3 text-body-sm"
              >
                <input
                  type="checkbox"
                  checked={form[key]}
                  onChange={(e) => setField(key, e.target.checked)}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3">
        <button type="submit" disabled={saving} className="btn">
          {saving ? "Saving…" : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
