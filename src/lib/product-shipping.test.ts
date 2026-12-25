import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isPermittedGst,
  isValidHsn,
  measurementsComplete,
} from "./product-shipping.ts";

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
});
