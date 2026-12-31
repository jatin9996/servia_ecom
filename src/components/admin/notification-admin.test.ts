import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it } from "node:test";
import assert from "node:assert/strict";

const root = join(dirname(fileURLToPath(import.meta.url)), "../..");

function read(rel: string) {
  return readFileSync(join(root, rel), "utf8");
}

describe("admin notification management", () => {
  it("keeps notifications in admin navigation", () => {
    assert.equal(read("components/admin/shell.tsx").includes("/admin/notifications"), true);
  });

  it("renders dashboard filters, empty state, and confirmation-protected actions", () => {
    const page = read("app/admin/notifications/page.tsx");
    const detail = read("app/admin/notifications/[id]/page.tsx");
    const actions = read("components/admin/notification-actions.tsx");
    assert.equal(page.includes("Provider accepted"), true);
    assert.equal(page.includes("No messages match these filters."), true);
    assert.equal(page.includes("Customer email"), true);
    assert.equal(page.includes("Reset filters"), true);
    assert.equal(page.includes("Page "), true);
    assert.equal(page.includes("dashboard.error || list.error"), true);
    assert.equal(page.includes("Processing"), true);
    assert.equal(page.includes("Queue backlog"), true);
    assert.equal(page.includes("Worker last successful execution"), true);
    assert.equal(detail.includes("Attempt history"), true);
    assert.equal(actions.includes("window.confirm"), true);
    assert.equal(actions.includes("disabled={pending || !canRetry}"), true);
    assert.equal(actions.includes("parseEmailPreviewResponse"), true);
  });
});
