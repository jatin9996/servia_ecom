import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  bagLineKey,
  pickDefaultVariant,
  resolveActiveVariants,
  resolveVariantPricing,
  type ProductVariantLike,
} from "./variants.ts";

describe("variant selection helpers", () => {
  const variants: ProductVariantLike[] = [
    { id: "v-oos", name: "100 mL", size: "100 mL", price: 1199, mrp: 1499, stock: 0, active: true },
    { id: "v-30", name: "30 mL", size: "30 mL", price: 499, mrp: 699, stock: 12, active: true },
    { id: "v-50", name: "50 mL", size: "50 mL", price: 799, mrp: 999, stock: 4, active: true },
    { id: "v-inactive", name: "10 mL", size: "10 mL", price: 199, mrp: 249, stock: 50, active: false },
  ];

  it("filters out inactive variants", () => {
    const active = resolveActiveVariants(variants);
    assert.deepEqual(active.map((v) => v.id), ["v-oos", "v-30", "v-50"]);
    assert.deepEqual(resolveActiveVariants(undefined), []);
  });

  it("picks the first in-stock active variant, falling back to first variant when all OOS", () => {
    const active = resolveActiveVariants(variants);
    assert.equal(pickDefaultVariant(active)?.id, "v-30");
    assert.equal(pickDefaultVariant([variants[0]])?.id, "v-oos");
    assert.equal(pickDefaultVariant([]), null);
  });

  it("computes variant price, MRP, discount, savings, stock and size with safe fallbacks", () => {
    const base = { price: 650, mrp: 850, size: "50 mL", stock: 20 };
    const noVar = resolveVariantPricing(base, null);
    assert.equal(noVar.price, 650);
    assert.equal(noVar.savings, 200);
    assert.equal(noVar.discountPct, 24);

    const v50 = resolveVariantPricing(base, variants[2]);
    assert.equal(v50.price, 799);
    assert.equal(v50.mrp, 999);
    assert.equal(v50.savings, 200);
    assert.equal(v50.discountPct, 20);
    assert.equal(v50.stock, 4);
    assert.equal(v50.size, "50 mL");

    const vFallback = resolveVariantPricing(base, {
      id: "v-fb",
      name: "Travel Pack",
      stock: 3,
      active: true,
    });
    assert.equal(vFallback.price, 650);
    assert.equal(vFallback.mrp, 850);
    assert.equal(vFallback.size, "Travel Pack");
    assert.equal(vFallback.stock, 3);
  });

  it("keys cart lines by productId::variantId when variantId is set", () => {
    assert.equal(bagLineKey({ productId: "p1" }), "p1");
    assert.equal(bagLineKey({ productId: "p1", variantId: null }), "p1");
    assert.equal(bagLineKey({ productId: "p1", variantId: "v-30" }), "p1::v-30");
    assert.notEqual(
      bagLineKey({ productId: "p1", variantId: "v-30" }),
      bagLineKey({ productId: "p1", variantId: "v-50" }),
    );
  });
});
