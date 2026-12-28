import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildProductPayload,
  isPermittedGst,
  isValidHsn,
  measurementsComplete,
  validateProductForm,
} from "./product-shipping.ts";

function baseForm() {
  return {
    name: "SERASOFT Ceramide Face Moisturiser",
    slug: "serasoft-ceramide-face-moisturiser",
    sku: "SRV-TEST-01",
    hsn: "",
    price: 499,
    mrp: 599,
    stock: 0,
    gstPercent: 18,
    weightGrams: 0,
    lengthCm: 0,
    breadthCm: 0,
    heightCm: 0,
    physical: true,
    active: false,
    imageUrl: "",
    images: [],
    badge: "",
    pairsWith: "",
    concerns: ["dryness"],
    skinTypes: ["Dry"],
    ingredients: [{ name: "Ceramide", concentration: "1%", benefit: "Barrier support" }],
  };
}

describe("admin product shipping validation helpers", () => {
  it("accepts warehouse HSN and GST values used by the admin form", () => {
    assert.equal(isValidHsn("3304"), true);
    assert.equal(isValidHsn("330499"), true);
    assert.equal(isValidHsn("33"), false);
    assert.equal(isPermittedGst(18), true);
    assert.equal(isPermittedGst(7), false);
  });

  it("requires positive weight and dimensions before shipping-ready status", () => {
    assert.equal(
      measurementsComplete({
        weightGrams: 200,
        lengthCm: 12,
        breadthCm: 8,
        heightCm: 6,
      }),
      true,
    );
    assert.equal(
      measurementsComplete({
        weightGrams: 0,
        lengthCm: 12,
        breadthCm: 8,
        heightCm: 6,
      }),
      false,
    );
  });

  it("validates price <= mrp, positive whole INR amounts, and GST slabs", () => {
    assert.deepEqual(validateProductForm(baseForm()), {});
    assert.equal(
      validateProductForm({ ...baseForm(), price: 650, mrp: 599 }).price,
      "Selling price cannot exceed MRP.",
    );
    assert.equal(
      validateProductForm({ ...baseForm(), price: 0, mrp: 599 }, "publish").price,
      "Selling price must be a positive whole number in INR.",
    );
    assert.equal(
      validateProductForm({ ...baseForm(), price: 499.5, mrp: 599 }, "publish").price,
      "Selling price must be a positive whole number in INR.",
    );
    assert.equal(
      validateProductForm({ ...baseForm(), mrp: 0 }, "publish").mrp,
      "MRP must be a positive whole number in INR.",
    );
    assert.ok(validateProductForm({ ...baseForm(), gstPercent: 7 }, "publish").gstPercent);
  });

  it("allows inactive drafts without measurements and omits zero fields from payload", () => {
    const draft = baseForm();
    assert.deepEqual(validateProductForm(draft), {});
    const payload = buildProductPayload(draft);
    assert.equal("weightGrams" in payload, false);
    assert.equal("lengthCm" in payload, false);
    assert.equal("breadthCm" in payload, false);
    assert.equal("heightCm" in payload, false);
    assert.equal("hsn" in payload, false);

    // Partial invalid measurements on draft are still rejected
    const badDraft = validateProductForm({ ...draft, weightGrams: -5, lengthCm: 0.2 });
    assert.ok(badDraft.weightGrams);
    assert.ok(badDraft.lengthCm);

    // Active physical products require HSN + all dimensions
    const activeErrors = validateProductForm({ ...draft, active: true });
    assert.ok(activeErrors.hsn);
    assert.ok(activeErrors.weightGrams);
    assert.ok(activeErrors.lengthCm);
    assert.ok(activeErrors.breadthCm);
    assert.ok(activeErrors.heightCm);
  });

  it("prevents duplicate image URLs in gallery validation and syncs primary imageUrl", () => {
    const dupErrors = validateProductForm({
      ...baseForm(),
      images: [
        { url: "/uploads/products/a.jpg", sort: 0 },
        { url: "/uploads/products/a.jpg", sort: 1 },
      ],
    });
    assert.ok(dupErrors.images);

    const payload = buildProductPayload({
      ...baseForm(),
      images: [
        { url: "/uploads/products/first.jpg", alt: "First", sort: 5 },
        { url: "/uploads/products/second.jpg", alt: "Second", sort: 2 },
      ],
    });
    assert.equal(payload.imageUrl, "/uploads/products/first.jpg");
    assert.deepEqual(payload.images, [
      { url: "/uploads/products/first.jpg", alt: "First", sort: 0, isPublic: true, isPrimary: false },
      { url: "/uploads/products/second.jpg", alt: "Second", sort: 1, isPublic: true, isPrimary: false },
    ]);
  });
});
