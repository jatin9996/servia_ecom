import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { sanitizeNextPath } from "./auth-redirect.ts";

describe("sanitizeNextPath", () => {
  it("preserves deep admin destinations for ADMIN users", () => {
    assert.equal(
      sanitizeNextPath("/admin/products/shipping/import", "ADMIN"),
      "/admin/products/shipping/import",
    );
    assert.equal(
      sanitizeNextPath("/admin/products/shipping?tab=audit", "ADMIN"),
      "/admin/products/shipping?tab=audit",
    );
    assert.equal(sanitizeNextPath("/account", "ADMIN"), "/admin");
    assert.equal(sanitizeNextPath(null, "ADMIN"), "/admin");
  });

  it("blocks CUSTOMER users from redirecting to admin pages", () => {
    assert.equal(sanitizeNextPath("/admin", "CUSTOMER"), "/account");
    assert.equal(
      sanitizeNextPath("/admin/products/shipping/import", "CUSTOMER"),
      "/account",
    );
    assert.equal(sanitizeNextPath("/admin/orders?page=2", "CUSTOMER"), "/account");
    assert.equal(sanitizeNextPath("/admin/products", undefined), "/account");
  });

  it("preserves safe relative storefront destinations for customers", () => {
    assert.equal(sanitizeNextPath("/checkout", "CUSTOMER"), "/checkout");
    assert.equal(sanitizeNextPath("/shop?concern=acne", "CUSTOMER"), "/shop?concern=acne");
  });

  it("rejects external, protocol-relative, backslash, encoded, and auth-loop URLs", () => {
    const unsafe = [
      "https://evil.example/admin",
      "http://evil.example",
      "//evil.example/admin",
      "/\\evil.example",
      "javascript:alert(1)",
      "data:text/html,<script>alert(1)</script>",
      "/%2fevil.example",
      "/%5cevil.example",
      "/login",
      "/login?next=/admin",
      "/register",
      "admin/products",
    ];
    for (const target of unsafe) {
      assert.equal(sanitizeNextPath(target, "ADMIN"), "/admin", `ADMIN: ${target}`);
      assert.equal(sanitizeNextPath(target, "CUSTOMER"), "/account", `CUSTOMER: ${target}`);
    }
  });
});
