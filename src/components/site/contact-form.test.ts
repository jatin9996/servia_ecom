import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const source = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "contact-form.tsx"), "utf8");

describe("contact form submission safety", () => {
  it("captures the form before await, resets only after success, and blocks duplicate submits", () => {
    assert.equal(source.includes("const formEl = event.currentTarget"), true);
    assert.equal(source.includes("formRef.current?.reset()"), true);
    assert.equal(source.includes("event.currentTarget.reset()"), false);
    assert.equal(source.includes("if (inFlight.current || pending) return"), true);
    assert.equal(source.includes("disabled={pending}"), true);
    assert.equal(source.includes("Your message has been received"), true);
    assert.equal(source.includes("email has been sent"), false);
  });
});
