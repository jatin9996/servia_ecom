import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { formatInrAmount, formatUserError } from "./format-error.ts";

describe("format-error utilities", () => {
  it("hides raw JSON, stack traces, and Prisma errors from users", () => {
    assert.equal(
      formatUserError('{"statusCode":500,"message":"boom"}'),
      "We could not complete this request. Please try again.",
    );
    assert.equal(
      formatUserError("PrismaClientKnownRequestError: constraint failed"),
      "We could not complete this request. Please try again.",
    );
    assert.equal(
      formatUserError("Error: boom\n    at Service.run (/app/src/a.ts:12:5)"),
      "We could not complete this request. Please try again.",
    );
  });

  it("replaces environment variable leaks with business-facing copy", () => {
    assert.equal(
      formatUserError("SHIPROCKET_EMAIL is missing"),
      "Account configuration is incomplete. Please update the settings or contact support.",
    );
    assert.equal(
      formatUserError("Set SHIPPING_MODE=shiprocket to enable"),
      "Account configuration is incomplete. Please update the settings or contact support.",
    );
  });

  it("preserves clean user-facing validation errors and strips HTTP jargon", () => {
    assert.equal(
      formatUserError("HTTP 400: Delivery PIN code must be 6 digits."),
      "Delivery PIN code must be 6 digits.",
    );
    assert.equal(
      formatUserError({ error: "Enter a valid email address." }),
      "Enter a valid email address.",
    );
  });

  it("never represents missing wallet balance as ₹0", () => {
    assert.equal(formatInrAmount(null), "Unavailable");
    assert.equal(formatInrAmount(undefined), "Unavailable");
    assert.equal(formatInrAmount(""), "Unavailable");
    assert.equal(formatInrAmount("not-a-number"), "Unavailable");
    assert.match(formatInrAmount(0), /₹0/);
    assert.match(formatInrAmount(12500.5), /12,500\.5/);
  });
});
