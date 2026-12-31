import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { parseEmailPreviewResponse } from "./notification-preview.ts";
import { sanitizePreviewHtml } from "./email-preview-sanitize.ts";

describe("email preview parsing and sandboxing", () => {
  it("reads the top-level preview contract", () => {
    const parsed = parseEmailPreviewResponse({
      template: "welcome",
      html: "<p>Welcome</p>",
      text: "Welcome",
    });
    assert.deepEqual(parsed, {
      template: "welcome",
      html: "<p>Welcome</p>",
      text: "Welcome",
    });
  });

  it("still accepts a nested envelope", () => {
    const parsed = parseEmailPreviewResponse({
      data: { template: "invoice_issued", html: "<p>Invoice</p>", text: "Invoice" },
    });
    assert.equal(parsed?.template, "invoice_issued");
    assert.equal(parsed?.text, "Invoice");
  });

  it("strips scripts, forms, and tracking pixels from preview HTML", () => {
    const sanitized = sanitizePreviewHtml(
      `<html><head></head><body><script>alert(1)</script><form action="/x"></form><img src="https://tracker.example/pixel.gif"><p onclick="steal()">Hi</p></body></html>`,
    );
    assert.equal(sanitized.includes("<script"), false);
    assert.equal(sanitized.includes("<form"), false);
    assert.equal(sanitized.includes("pixel.gif"), false);
    assert.equal(sanitized.includes("onclick"), false);
    assert.equal(sanitized.includes("Content-Security-Policy"), true);
  });
});
