"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES, CONCERNS, SKIN_TYPES } from "@/lib/catalog";
import {
  PERMITTED_GST_PERCENTS,
  buildProductPayload,
  validateProductForm,
} from "@/lib/product-shipping";
import {
  ProductImageManager,
  type ManagedProductImage,
} from "@/components/admin/product-image-manager";

type Ingredient = { name: string; concentration: string; benefit: string };

export type ProductFormValues = {
  name: string;
  slug: string;
  concernLine: string;
  description: string;
  howToUse: string;
  doctorNote: string;
  price: number;
  mrp: number;
  sku: string;
  stock: number;
  imageUrl: string;
  images: ManagedProductImage[];
  hsn: string;
  weightGrams: number;
  lengthCm: number;
  breadthCm: number;
  heightCm: number;
  gstPercent: number;
  shippingType: string;
  fragile: boolean;
  physical: boolean;
  category: string;
  concerns: string[];
  skinTypes: string[];
  pairsWith: string;
  accent: string;
  mark: string;
  size: string;
  whenToUse: string;
  badge: string;
  featured: number;
  active: boolean;
  ingredients: Ingredient[];
  brand: string;
  seoTitle: string;
  seoDescription: string;
  socialImageUrl: string;
  fullIngredients: string;
  precautions: string;
  lowStockThreshold: number;
  inventoryConfirmed: boolean;
  shippingEligible: boolean;
  codEligible: boolean;
  isBestseller: boolean;
  isNewArrival: boolean;
  customBadge: string;
  promotionalPrice: number;
  promoStartsAt: string;
  promoEndsAt: string;
  trackInventory: boolean;
  subcategory: string;
  quantity: number;
  measurementUnit: string;
  relatedSlugs: string;
  benefits: string;
  faqs: Array<{ question: string; answer: string }>;
  variants: Array<{
    id?: string;
    name: string;
    sku?: string | null;
    size?: string | null;
    price?: number | null;
    mrp?: number | null;
    stock: number;
    active: boolean;
  }>;
};

const empty: ProductFormValues = {
  name: "",
  slug: "",
  concernLine: "",
  description: "",
  howToUse: "",
  doctorNote: "",
  price: 0,
  mrp: 0,
  sku: "",
  stock: 0,
  imageUrl: "",
  images: [],
  hsn: "",
  weightGrams: 0,
  lengthCm: 0,
  breadthCm: 0,
  heightCm: 0,
  gstPercent: -1,
  shippingType: "SURFACE",
  fragile: false,
  physical: true,
  category: "serum",
  concerns: ["pigmentation"],
  skinTypes: ["Combination"],
  pairsWith: "",
  accent: "#0F294D",
  mark: "",
  size: "",
  whenToUse: "AM + PM",
  badge: "",
  featured: 20,
  active: false,
  ingredients: [{ name: "", concentration: "", benefit: "" }],
  brand: "Seravia Lifesciences",
  seoTitle: "",
  seoDescription: "",
  socialImageUrl: "",
  fullIngredients: "",
  precautions: "",
  lowStockThreshold: 12,
  inventoryConfirmed: false,
  shippingEligible: true,
  codEligible: true,
  isBestseller: false,
  isNewArrival: false,
  customBadge: "",
  promotionalPrice: 0,
  promoStartsAt: "",
  promoEndsAt: "",
  trackInventory: true,
  subcategory: "",
  quantity: 0,
  measurementUnit: "",
  relatedSlugs: "",
  benefits: "",
  faqs: [],
  variants: [],
};

function FieldError({ message }: { message?: string }) {
  if (!message) return null;
  return <p className="mt-1 font-body text-[12px] text-error">{message}</p>;
}

function SectionHeading({
  step,
  title,
  description,
}: {
  step: string;
  title: string;
  description: string;
}) {
  return (
    <div className="border-b border-outline-variant pb-2">
      <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-primary">
        {step}
      </p>
      <h2 className="mt-0.5 font-display text-lg font-medium text-on-surface">
        {title}
      </h2>
      <p className="font-body text-label-sm text-on-surface-variant">
        {description}
      </p>
    </div>
  );
}

export function ProductForm({ initial, id }: { initial?: ProductFormValues; id?: string }) {
  const router = useRouter();
  const [values, setValues] = useState<ProductFormValues>(initial ?? empty);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [tab, setTab] = useState(0);
  const [dirty, setDirty] = useState(false);
  useEffect(() => {
    if (!dirty) return;
    const handler = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [dirty]);
  const tabs = [
    "Basic Information",
    "Pricing & Tax",
    "Inventory & Variants",
    "Images & Videos",
    "Ingredients & Benefits",
    "Shipping",
    "SEO & Marketing",
    "Preview & Publish",
  ];

  const discountPct =
    values.mrp > 0 && values.price > 0 && values.price <= values.mrp
      ? Math.round(((values.mrp - values.price) / values.mrp) * 100)
      : null;
  const priceExceedsMrp =
    values.price > 0 && values.mrp > 0 && values.price > values.mrp;

  function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
    setDirty(true);
    setValues((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => {
      if (!current[key]) return current;
      const next = { ...current };
      delete next[key];
      return next;
    });
  }

  const errorTabAndLabel: Record<string, { tab: number; label: string }> = {
    name: { tab: 0, label: "Product name" },
    slug: { tab: 0, label: "Slug" },
    sku: { tab: 0, label: "SKU" },
    price: { tab: 1, label: "Selling price" },
    mrp: { tab: 1, label: "MRP" },
    gstPercent: { tab: 1, label: "GST %" },
    hsn: { tab: 1, label: "HSN code" },
    stock: { tab: 2, label: "Stock" },
    inventoryConfirmed: { tab: 2, label: "Opening stock confirmed" },
    imageUrl: { tab: 3, label: "Cover photo" },
    images: { tab: 3, label: "Images & videos" },
    concernLine: { tab: 4, label: "Concern line" },
    description: { tab: 4, label: "Description" },
    howToUse: { tab: 4, label: "How to use" },
    ingredients: { tab: 4, label: "Ingredients" },
    concerns: { tab: 4, label: "Skin concerns" },
    skinTypes: { tab: 4, label: "Skin types" },
    variants: { tab: 2, label: "Variants" },
    weightGrams: { tab: 5, label: "Weight (g)" },
    lengthCm: { tab: 5, label: "Length (cm)" },
    breadthCm: { tab: 5, label: "Breadth (cm)" },
    heightCm: { tab: 5, label: "Height (cm)" },
  };

  function showValidationErrors(errors: Record<string, string>, prefix: string) {
    const keys = Object.keys(errors);
    if (!keys.length) return;
    const summary = keys
      .map((key) => `${errorTabAndLabel[key]?.label ?? key}: ${errors[key]}`)
      .join(" · ");
    setError(`${prefix} (${summary})`);
    const firstTab = errorTabAndLabel[keys[0]]?.tab;
    if (typeof firstTab === "number") setTab(firstTab);
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    const validationErrors = validateProductForm(values, values.active ? "publish" : "draft");
    setFieldErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      showValidationErrors(validationErrors, "Please fix these fields before saving");
      return;
    }

    setPending(true);
    setError("");
    try {
      const response = await fetch(id ? `/api/admin/products/${id}` : "/api/admin/products", {
        method: id ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...buildProductPayload({
            ...values,
            relatedSlugs: values.relatedSlugs.split(",").map((item) => item.trim()).filter(Boolean),
            benefits: values.benefits.split("\n").map((item) => item.trim()).filter(Boolean),
            quantity: values.quantity > 0 ? values.quantity : null,
            measurementUnit: values.measurementUnit || null,
            subcategory: values.subcategory || null,
            promoStartsAt: values.promoStartsAt || null,
            promoEndsAt: values.promoEndsAt || null,
          } as never),
          active: Boolean(id) && values.active,
        }),
      });
      const data = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(data.error ?? "Could not save product.");
        return;
      }
      setDirty(false);
      router.push("/admin/products");
      router.refresh();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setPending(false);
    }
  }

  const measurementsRequired = values.physical && values.active;

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid max-w-4xl gap-8 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl"
    >
      <div className="flex flex-wrap gap-2">
        {tabs.map((label, index) => (
          <button
            key={label}
            type="button"
            onClick={() => setTab(index)}
            className={`rounded-full px-3 py-1.5 font-label text-label-sm ${
              tab === index
                ? "bg-primary text-primary-on"
                : "border border-outline-variant text-on-surface"
            }`}
          >
            {label}
          </button>
        ))}
      </div>
      {dirty ? (
        <p className="font-body text-label-sm text-secondary">You have unsaved changes.</p>
      ) : null}
      {/* 1. Basic Information */}
      <section className={`space-y-4 ${tab === 0 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 01"
          title="Basic Information"
          description="Official product identity, SKU code, category, and storefront placement."
        />
        <div>
          <label className="label">Brand</label>
          <input className="field" value={values.brand} onChange={(event) => set("brand", event.target.value)} />
        </div>
        <div>
          <label className="label">Product Name</label>
          <input
            className="field"
            value={values.name}
            onChange={(event) => {
              const name = event.target.value;
              set("name", name);
              if (!id) {
                set(
                  "slug",
                  name
                    .toLowerCase()
                    .replace(/[^a-z0-9]+/g, "-")
                    .replace(/(^-|-$)/g, ""),
                );
              }
            }}
            required
          />
          <FieldError message={fieldErrors.name} />
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Slug</label>
            <input
              className="field"
              value={values.slug}
              onChange={(event) => set("slug", event.target.value)}
              required
            />
            <FieldError message={fieldErrors.slug} />
          </div>
          <div>
            <label className="label">SKU</label>
            <input
              className="field"
              value={values.sku}
              onChange={(event) => set("sku", event.target.value)}
              required
            />
            <FieldError message={fieldErrors.sku} />
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Category</label>
            <select
              className="field"
              value={values.category}
              onChange={(event) => set("category", event.target.value)}
            >
              {CATEGORIES.map((item) => (
                <option key={item.slug} value={item.slug}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Subcategory</label>
            <input className="field" value={values.subcategory} onChange={(event) => set("subcategory", event.target.value)} />
          </div>
          <div>
            <label className="label">When to use</label>
            <select
              className="field"
              value={values.whenToUse}
              onChange={(event) => set("whenToUse", event.target.value)}
            >
              {["AM", "PM", "AM + PM"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div>
            <label className="label">Size / Volume</label>
            <input
              className="field"
              value={values.size}
              placeholder="50 mL"
              onChange={(event) => set("size", event.target.value)}
            />
          </div>
          <div>
            <label className="label">Label Mark</label>
            <input
              className="field"
              value={values.mark}
              placeholder="SPF 80+"
              onChange={(event) => set("mark", event.target.value)}
            />
          </div>
          <div>
            <label className="label">Accent Hex</label>
            <input
              className="field"
              value={values.accent}
              placeholder="#0F294D"
              onChange={(event) => set("accent", event.target.value)}
            />
          </div>
          <div>
            <label className="label">Badge</label>
            <input
              className="field"
              value={values.badge}
              onChange={(event) => set("badge", event.target.value)}
              placeholder="Bestseller"
            />
          </div>
          <div>
            <label className="label">Quantity</label>
            <input type="number" className="field" value={values.quantity || ""} onChange={(event) => set("quantity", Number(event.target.value) || 0)} />
          </div>
          <div>
            <label className="label">Unit</label>
            <input className="field" value={values.measurementUnit} placeholder="ml" onChange={(event) => set("measurementUnit", event.target.value)} />
          </div>
          <div>
            <label className="label">Featured Rank</label>
            <input
              type="number"
              className="field"
              value={values.featured}
              onChange={(event) => set("featured", Number(event.target.value))}
            />
          </div>
        </div>
      </section>

      {/* 2. Pricing & Tax */}
      <section className={`space-y-4 ${tab === 1 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 02"
          title="Pricing & Tax"
          description="Whole-number INR pricing, supported GST slab, and HSN code."
        />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
        <div>
          <label className="label">Promotional price (INR)</label>
          <input
            type="number"
            className="field"
            value={values.promotionalPrice || ""}
            onChange={(event) => set("promotionalPrice", Number(event.target.value) || 0)}
          />
        </div>
        <div>
          <label className="label">Selling Price (INR)</label>
            <input
              type="number"
              min={1}
              step={1}
              className="field"
              value={values.price}
              onChange={(event) => set("price", Number(event.target.value))}
              required
            />
            <FieldError
              message={
                fieldErrors.price ||
                (priceExceedsMrp ? "Selling price cannot exceed MRP." : undefined)
              }
            />
          </div>
          <div>
            <label className="label">MRP (INR)</label>
            <input
              type="number"
              min={1}
              step={1}
              className="field"
              value={values.mrp}
              onChange={(event) => set("mrp", Number(event.target.value))}
              required
            />
            <FieldError message={fieldErrors.mrp} />
          </div>
          <div>
            <label className="label">GST %</label>
            <select
              aria-label="GST percentage"
              className="field"
              value={values.gstPercent < 0 ? "" : values.gstPercent}
              onChange={(event) => set("gstPercent", event.target.value === "" ? -1 : Number(event.target.value))}
            >
              <option value="">Not set</option>
              {PERMITTED_GST_PERCENTS.map((rate) => (
                <option key={rate} value={rate}>
                  {rate}%
                </option>
              ))}
            </select>
            <FieldError message={fieldErrors.gstPercent} />
          </div>
          <div>
            <label className="label">HSN Code</label>
            <input
              className="field"
              value={values.hsn}
              maxLength={12}
              onChange={(event) => set("hsn", event.target.value)}
              placeholder={measurementsRequired ? "e.g. 3304" : "Optional for draft"}
            />
            <FieldError message={fieldErrors.hsn} />
          </div>
        </div>
        {discountPct !== null ? (
          <p className="font-mono text-[11px] text-on-surface-variant">
            {discountPct > 0
              ? `Calculated discount: ${discountPct}% off MRP (INR ${values.mrp - values.price} savings).`
              : "Selling at full MRP (0% discount)."}
          </p>
        ) : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className="label">Promo start</label>
            <input type="datetime-local" className="field" value={values.promoStartsAt} onChange={(event) => set("promoStartsAt", event.target.value)} />
          </div>
          <div>
            <label className="label">Promo end</label>
            <input type="datetime-local" className="field" value={values.promoEndsAt} onChange={(event) => set("promoEndsAt", event.target.value)} />
          </div>
        </div>
      </section>

      {/* 3. Product Information */}
      <section className={`space-y-4 ${tab === 4 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 03"
          title="Product Information"
          description="Clinical copy, usage directions, concerns, skin types, and ingredient deck."
        />
        <div>
          <label className="label">Concern line</label>
          <input
            className="field"
            value={values.concernLine}
            onChange={(event) => set("concernLine", event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea
            className="field min-h-24"
            value={values.description}
            onChange={(event) => set("description", event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">How to use</label>
          <textarea
            className="field min-h-24"
            value={values.howToUse}
            onChange={(event) => set("howToUse", event.target.value)}
            required
          />
        </div>
        <div>
          <label className="label">Doctor note</label>
          <textarea
            className="field min-h-24"
            value={values.doctorNote}
            onChange={(event) => set("doctorNote", event.target.value)}
            required
          />
        </div>
        <fieldset>
          <legend className="label">Concerns</legend>
          <div className="flex flex-wrap gap-3 text-sm">
            {CONCERNS.map((concern) => (
              <label key={concern.slug} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={values.concerns.includes(concern.slug)}
                  onChange={(event) => {
                    set(
                      "concerns",
                      event.target.checked
                        ? [...values.concerns, concern.slug]
                        : values.concerns.filter((item) => item !== concern.slug),
                    );
                  }}
                />
                {concern.name}
              </label>
            ))}
          </div>
          <FieldError message={fieldErrors.concerns} />
        </fieldset>
        <fieldset>
          <legend className="label">Skin types</legend>
          <div className="flex flex-wrap gap-3 text-sm">
            {SKIN_TYPES.map((type) => (
              <label key={type} className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={values.skinTypes.includes(type)}
                  onChange={(event) => {
                    set(
                      "skinTypes",
                      event.target.checked
                        ? [...values.skinTypes, type]
                        : values.skinTypes.filter((item) => item !== type),
                    );
                  }}
                />
                {type}
              </label>
            ))}
          </div>
          <FieldError message={fieldErrors.skinTypes} />
        </fieldset>
        <div>
          <label className="label">Pairs with (slugs, comma separated)</label>
          <input
            className="field"
            value={values.pairsWith}
            onChange={(event) => set("pairsWith", event.target.value)}
          />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <p className="label">Ingredients</p>
            <button
              type="button"
              className="text-xs underline"
              onClick={() =>
                set("ingredients", [
                  ...values.ingredients,
                  { name: "", concentration: "", benefit: "" },
                ])
              }
            >
              Add ingredient
            </button>
          </div>
          <div className="space-y-3">
            {values.ingredients.map((ingredient, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-3">
                <input
                  className="field"
                  placeholder="Name"
                  value={ingredient.name}
                  onChange={(event) => {
                    const next = [...values.ingredients];
                    next[index] = { ...ingredient, name: event.target.value };
                    set("ingredients", next);
                  }}
                />
                <input
                  className="field"
                  placeholder="Concentration"
                  value={ingredient.concentration}
                  onChange={(event) => {
                    const next = [...values.ingredients];
                    next[index] = {
                      ...ingredient,
                      concentration: event.target.value,
                    };
                    set("ingredients", next);
                  }}
                />
                <input
                  className="field"
                  placeholder="Why it is here"
                  value={ingredient.benefit}
                  onChange={(event) => {
                    const next = [...values.ingredients];
                    next[index] = { ...ingredient, benefit: event.target.value };
                    set("ingredients", next);
                  }}
                />
              </div>
            ))}
          </div>
          <FieldError message={fieldErrors.ingredients} />
        </div>
        <div>
          <label className="label">Full ingredient list</label>
          <textarea className="field min-h-24" value={values.fullIngredients} onChange={(event) => set("fullIngredients", event.target.value)} />
        </div>
        <div>
          <label className="label">Precautions and warnings</label>
          <textarea className="field min-h-24" value={values.precautions} onChange={(event) => set("precautions", event.target.value)} />
        </div>
        <div>
          <label className="label">Benefits (one per line)</label>
          <textarea className="field min-h-24" value={values.benefits} onChange={(event) => set("benefits", event.target.value)} />
        </div>
        <div>
          <div className="flex items-center justify-between">
            <p className="label">FAQs</p>
            <button type="button" className="text-xs underline" onClick={() => set("faqs", [...values.faqs, { question: "", answer: "" }])}>
              Add FAQ
            </button>
          </div>
          <div className="space-y-2">
            {values.faqs.map((faq, index) => (
              <div key={index} className="grid gap-2">
                <input className="field" placeholder="Question" value={faq.question} onChange={(event) => {
                  const next = [...values.faqs];
                  next[index] = { ...faq, question: event.target.value };
                  set("faqs", next);
                }} />
                <textarea className="field min-h-16" placeholder="Answer" value={faq.answer} onChange={(event) => {
                  const next = [...values.faqs];
                  next[index] = { ...faq, answer: event.target.value };
                  set("faqs", next);
                }} />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Image Gallery */}
      <section className={`space-y-4 ${tab === 3 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 04"
          title="Images & Videos"
          description="Add up to 20 photos and 5 videos per product (configurable). Only a visible photo can be the cover photo. Hidden media stays in admin and is hidden from shoppers."
        />
        <ProductImageManager
          primaryUrl={values.imageUrl}
          images={values.images}
          onChange={({ imageUrl, images }) => {
            setValues((current) => ({ ...current, imageUrl, images }));
            setFieldErrors((current) => {
              if (!current.images) return current;
              const next = { ...current };
              delete next.images;
              return next;
            });
          }}
        />
        <FieldError message={fieldErrors.images} />
      </section>

      {/* 5. Inventory */}
      <section className={`space-y-4 ${tab === 2 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 05"
          title="Inventory"
          description="Opening or available sellable unit count."
        />
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={values.inventoryConfirmed}
            onChange={(event) => set("inventoryConfirmed", event.target.checked)}
          />
          Inventory confirmed by admin
        </label>
        <div className="max-w-xs">
          <label className="label">Low-stock threshold</label>
          <input
            type="number"
            className="field"
            value={values.lowStockThreshold}
            onChange={(event) => set("lowStockThreshold", Number(event.target.value))}
          />
        </div>
        <div className="max-w-xs">
          <label className="label">Stock quantity</label>
          <input
            type="number"
            min={0}
            step={1}
            className="field"
            value={values.stock}
            onChange={(event) => set("stock", Number(event.target.value))}
          />
          <FieldError message={fieldErrors.stock} />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={values.trackInventory} onChange={(event) => set("trackInventory", event.target.checked)} />
          Track inventory
        </label>
        <div>
          <div className="flex items-center justify-between">
            <p className="label">Variants</p>
            <button type="button" className="text-xs underline" onClick={() => set("variants", [...values.variants, { name: "", sku: "", size: values.size, price: null, mrp: null, stock: 0, active: true }])}>
              Add variant
            </button>
          </div>
          <div className="space-y-2">
            {values.variants.map((variant, index) => (
              <div key={index} className="grid gap-2 sm:grid-cols-4">
                <input className="field" placeholder="Name" value={variant.name} onChange={(event) => {
                  const next = [...values.variants];
                  next[index] = { ...variant, name: event.target.value };
                  set("variants", next);
                }} />
                <input className="field" placeholder="SKU" value={variant.sku ?? ""} onChange={(event) => {
                  const next = [...values.variants];
                  next[index] = { ...variant, sku: event.target.value };
                  set("variants", next);
                }} />
                <input className="field" type="number" placeholder="Stock" value={variant.stock} onChange={(event) => {
                  const next = [...values.variants];
                  next[index] = { ...variant, stock: Number(event.target.value) || 0 };
                  set("variants", next);
                }} />
                <button type="button" className="text-xs text-error underline" onClick={() => set("variants", values.variants.filter((_, idx) => idx !== index))}>
                  Remove
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. Shipping Measurements */}
      <section className={`space-y-4 ${tab === 5 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 06"
          title="Shipping Measurements"
          description="Actual product weight and dimensions (packaging weight/padding are added centrally). Drafts may leave measurements blank and remain UNVERIFIED."
        />
        <div className="flex flex-wrap gap-6 text-sm">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={values.physical}
              onChange={(event) => set("physical", event.target.checked)}
            />
            Physical product that needs shipping
          </label>
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={values.fragile}
              onChange={(event) => set("fragile", event.target.checked)}
            />
            Fragile product
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={values.shippingEligible} onChange={(event) => set("shippingEligible", event.target.checked)} />
            Shipping eligible
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={values.codEligible} onChange={(event) => set("codEligible", event.target.checked)} />
            COD eligible
          </label>
        </div>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          <div>
            <label className="label">
              Weight (g){measurementsRequired ? " *" : ""}
            </label>
            <input
              type="number"
              min={1}
              className="field"
              value={values.weightGrams || ""}
              placeholder={measurementsRequired ? "Required" : "Optional (draft)"}
              onChange={(event) =>
                set("weightGrams", Number(event.target.value) || 0)
              }
              required={measurementsRequired}
            />
            <FieldError message={fieldErrors.weightGrams} />
          </div>
          <div>
            <label className="label">
              Length (cm){measurementsRequired ? " *" : ""}
            </label>
            <input
              type="number"
              min={0.5}
              step="0.1"
              className="field"
              value={values.lengthCm || ""}
              placeholder={measurementsRequired ? "Required" : "Optional (draft)"}
              onChange={(event) =>
                set("lengthCm", Number(event.target.value) || 0)
              }
              required={measurementsRequired}
            />
            <FieldError message={fieldErrors.lengthCm} />
          </div>
          <div>
            <label className="label">
              Breadth (cm){measurementsRequired ? " *" : ""}
            </label>
            <input
              type="number"
              min={0.5}
              step="0.1"
              className="field"
              value={values.breadthCm || ""}
              placeholder={measurementsRequired ? "Required" : "Optional (draft)"}
              onChange={(event) =>
                set("breadthCm", Number(event.target.value) || 0)
              }
              required={measurementsRequired}
            />
            <FieldError message={fieldErrors.breadthCm} />
          </div>
          <div>
            <label className="label">
              Height (cm){measurementsRequired ? " *" : ""}
            </label>
            <input
              type="number"
              min={0.5}
              step="0.1"
              className="field"
              value={values.heightCm || ""}
              placeholder={measurementsRequired ? "Required" : "Optional (draft)"}
              onChange={(event) =>
                set("heightCm", Number(event.target.value) || 0)
              }
              required={measurementsRequired}
            />
            <FieldError message={fieldErrors.heightCm} />
          </div>
          <div>
            <label className="label">Shipping type</label>
            <select
              className="field"
              value={values.shippingType}
              onChange={(event) => set("shippingType", event.target.value)}
            >
              {["SURFACE", "EXPRESS"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
        </div>
        <p className="rounded-lg border border-outline-variant bg-surface-low px-3 py-2 font-body text-[12px] text-on-surface-variant">
          {values.active
            ? "Active physical products require HSN, weight, and dimensions. All newly created or edited measurements remain UNVERIFIED until explicitly verified under Shipping Measurements."
            : "Draft mode: physical measurements may be left blank. No default values will be invented, status stays UNVERIFIED, and live Shiprocket shipping remains blocked until measurements are entered and verified."}
        </p>
      </section>

      <section className={`space-y-4 ${tab === 6 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 07"
          title="SEO & Marketing"
          description="Search metadata, badges, and merchandising flags."
        />
        <div>
          <label className="label">SEO title</label>
          <input className="field" value={values.seoTitle} onChange={(event) => set("seoTitle", event.target.value)} />
        </div>
        <div>
          <label className="label">SEO description</label>
          <textarea className="field min-h-24" value={values.seoDescription} onChange={(event) => set("seoDescription", event.target.value)} />
        </div>
        <div>
          <label className="label">Social sharing image URL</label>
          <input className="field" value={values.socialImageUrl} onChange={(event) => set("socialImageUrl", event.target.value)} />
        </div>
        <div className="flex flex-wrap gap-4 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={values.isBestseller} onChange={(event) => set("isBestseller", event.target.checked)} />
            Bestseller
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={values.isNewArrival} onChange={(event) => set("isNewArrival", event.target.checked)} />
            New arrival
          </label>
        </div>
        <div>
          <label className="label">Custom badge</label>
          <input className="field" value={values.customBadge} onChange={(event) => set("customBadge", event.target.value)} />
        </div>
        <div>
          <label className="label">Related product slugs</label>
          <input className="field" value={values.relatedSlugs} onChange={(event) => set("relatedSlugs", event.target.value)} />
        </div>
      </section>

      {/* 7. Publication Status */}
      <section className={`space-y-3 ${tab === 7 ? "" : "hidden"}`}>
        <SectionHeading
          step="Section 08"
          title="Publication Status"
          description="Keep products as inactive drafts until copy, pricing, imagery, and verified shipping data are complete."
        />
        <label className="flex items-start gap-3 rounded-lg border border-outline-variant bg-surface-low p-3 text-sm">
          <input
            type="checkbox"
            className="mt-0.5"
            checked={values.active}
            onChange={(event) => set("active", event.target.checked)}
          />
          <span>
            <span className="font-medium text-on-surface">
              {values.active ? "Active — visible on the storefront" : "Draft — hidden from the storefront"}
            </span>
            <span className="block font-body text-[12px] text-on-surface-variant">
              {values.active
                ? "Requires valid HSN, positive weight, and dimensions. Live shipping still requires explicit verification."
                : "Uncheck while entering catalogue data without confirmed warehouse measurements."}
            </span>
          </span>
        </label>
      </section>

      {error ? <p className="font-body text-body-md text-error">{error}</p> : null}
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn w-fit" disabled={pending}>
          {pending ? "Saving…" : "Save draft"}
        </button>
        {id ? (
          <>
            <a
              href={`/admin/products/${id}/preview`}
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm"
            >
              Preview product
            </a>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm"
              onClick={async () => {
                const publishErrors = validateProductForm({ ...values, active: true }, "publish");
                setFieldErrors(publishErrors);
                if (Object.keys(publishErrors).length) {
                  showValidationErrors(publishErrors, "Complete these required fields before publishing");
                  return;
                }
                setPending(true);
                const save = await fetch(`/api/admin/products/${id}`, {
                  method: "PATCH",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    ...buildProductPayload({
                      ...values,
                      relatedSlugs: values.relatedSlugs.split(",").map((item) => item.trim()).filter(Boolean),
                      benefits: values.benefits.split("\n").map((item) => item.trim()).filter(Boolean),
                      quantity: values.quantity > 0 ? values.quantity : null,
                      measurementUnit: values.measurementUnit || null,
                      subcategory: values.subcategory || null,
                      promoStartsAt: values.promoStartsAt || null,
                      promoEndsAt: values.promoEndsAt || null,
                    } as never),
                    active: false,
                  }),
                });
                if (!save.ok) {
                  setPending(false);
                  setError("Could not save before publishing.");
                  return;
                }
                const published = await fetch(`/api/admin/products/${id}/publish`, { method: "POST" });
                setPending(false);
                if (!published.ok) {
                  const data = (await published.json().catch(() => ({}))) as { error?: string };
                  setError(data.error ?? "Publication validation failed.");
                  return;
                }
                setDirty(false);
                router.push("/admin/products");
                router.refresh();
              }}
            >
              Publish
            </button>
            <button
              type="button"
              className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm"
              onClick={async () => {
                setPending(true);
                const unpublished = await fetch(`/api/admin/products/${id}/unpublish`, { method: "POST" });
                setPending(false);
                if (!unpublished.ok) {
                  setError("Could not unpublish product.");
                  return;
                }
                set("active", false);
                setDirty(false);
                router.refresh();
              }}
            >
              Unpublish
            </button>
          </>
        ) : null}
      </div>
    </form>
  );
}
