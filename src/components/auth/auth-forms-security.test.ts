import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const authFormsSource = readFileSync(
  new URL("./auth-forms.tsx", import.meta.url),
  "utf8",
);

describe("AuthForm production credential hygiene", () => {
  it("does not expose demo credentials or quick-fill buttons in the login UI", () => {
    const forbidden = [
      "Quick demo accounts",
      "Fill Customer",
      "Fill Admin Desk",
      "Seravia#Admin1",
      "Seravia#Care1",
      "admin@seravia.life",
      "mira@seravia.life",
    ];
    for (const token of forbidden) {
      assert.equal(
        authFormsSource.includes(token),
        false,
        `Found forbidden demo credential string: ${token}`,
      );
    }
  });

  it("preserves normal email/password login, customer OTP login, and safe redirect", () => {
    assert.equal(authFormsSource.includes('"/api/auth/login"'), true);
    assert.equal(authFormsSource.includes("PhoneAuthPanel"), true);
    assert.equal(authFormsSource.includes("sanitizeNextPath"), true);
    assert.equal(authFormsSource.includes("submittingRef"), true);
  });
});
