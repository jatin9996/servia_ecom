import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  activeProductVariants,
  cartLineKey,
  defaultVariantFor,
  resolveVariantDisplay,
} from "./variant-utils.ts";

describe("variant-utils", () => {
  const base = { price: 499, mrp: 599, size: "30 mL", stock: 10, sku: "BASE-01" };
  const variants = [
    { id: "v1", name: "30 mL Travel", size: "30 mL", price: 499, mrp: 599, stock: 0, active: true },
    { id: "v2", name: "50 mL Standard", size: "50 mL", price: 799, mrp: 999, stock: 8, active: true },
    { id: "v3", name: "100 mL Hidden", size: "100 mL", price: 1299, mrp: 1599, stock: 5, active: false },
  ];

  it("filters out inactive variants", () => {
    assert.deepEqual(activeProductVariants(variants).map((v) => v.id), ["v1", "v2"]);
  });

  it("picks the first in-stock active variant by default, or first variant when all OOS", () => {
    assert.equal(defaultVariantFor(activeProductVariants(variants))?.id, "v2");
    assert.equal(defaultVariantFor([variants[0]])?.id, "v1");
    assert.equal(defaultVariantFor([]), null);
  });

  it("builds separate cart line keys per variant and preserves legacy productId key when no variant", () => {
    assert.equal(cartLineKey({ productId: "p1" }), "p1");
    assert.equal(cartLineKey({ productId: "p1", variantId: "v1" }), "p1::v1");
    assert.equal(cartLineKey({ productId: "p1", variantId: "v2" }), "p1::v2");
    assert.notEqual(
      cartLineKey({ productId: "p1", variantId: "v1" }),
      cartLineKey({ productId: "p1", variantId: "v2" }),
    );
  });

  it("resolves effective price, mrp, discount, savings, net qty, and stock per selected variant", () => {
    const d = resolveVariantDisplay(base, variants[1]);
    assert.equal(d.variantId, "v2");
    assert.equal(d.variantName, "50 mL Standard");
    assert.equal(d.price, 799);
    assert.equal(d.mrp, 999);
    assert.equal(d.savings, 200);
    assert.equal(d.discountPct, 20);
    assert.equal(d.size, "50 mL");
    assert.equal(d.stock, 8);
  });

  it("preserves base product pricing when no variant is selected", () => {
    const d = resolveVariantDisplay(base, null);
    assert.equal(d.variantId, undefined);
    assert.equal(d.price, 499);
    assert.equal(d.mrp, 599);
    assert.equal(d.savings, 100);
    assert.equal(d.discountPct, 17);
  });
});
