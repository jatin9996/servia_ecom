import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

describe("admin email preview and testing UI", () => {
  it("uses a sandboxed iframe, desktop/mobile preview, and disabled test sending by default", () => {
    const modal = readFileSync(join(root, "components/admin/email-preview-modal.tsx"), "utf8");
    const panel = readFileSync(join(root, "components/admin/email-test-panel.tsx"), "utf8");
    const page = readFileSync(join(root, "app/admin/notifications/page.tsx"), "utf8");
    assert.equal(modal.includes('sandbox=""'), true);
    assert.equal(modal.includes("Escape"), true);
    assert.equal(modal.includes("Desktop"), true);
    assert.equal(modal.includes("Mobile"), true);
    assert.equal(panel.includes("status?.sendEnabled"), true);
    assert.equal(panel.includes("Send remains disabled"), true);
    assert.equal(panel.includes("/api/admin/notifications/email-test/templates"), true);
    assert.equal(panel.includes("Search templates"), true);
    assert.equal(panel.includes("Templates available"), true);
    assert.equal(panel.includes("window.confirm"), true);
    assert.equal(panel.includes("Send controlled test email"), true);
    assert.equal(panel.includes("DELIVERY UNVERIFIED"), true);
    assert.equal(panel.includes("bulk"), false);
    assert.equal(page.includes("emailTemplateRegistry"), true);
    assert.equal(page.includes('raw.channel || "EMAIL"'), true);
    assert.equal(page.includes("Historical SMS"), true);
    assert.equal(page.includes("md:hidden"), true);
  });
});
