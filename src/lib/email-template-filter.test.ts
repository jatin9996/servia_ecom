import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { filterEmailTemplates } from "./email-template-filter.ts";

const templates = [
  { id: "welcome", displayName: "Welcome", category: "Customer Account", audience: "customer" },
  { id: "admin_low_stock", displayName: "Admin low stock", category: "Inventory", audience: "admin" },
  { id: "invoice_issued", displayName: "Invoice issued", category: "Invoices", audience: "customer" },
];

describe("email template search and filtering", () => {
  it("searches by display name and identifier", () => {
    assert.deepEqual(
      filterEmailTemplates(templates, { search: "invoice" }).map((row) => row.id),
      ["invoice_issued"],
    );
  });

  it("filters by category and audience", () => {
    assert.deepEqual(
      filterEmailTemplates(templates, { category: "Inventory", audience: "admin" }).map((row) => row.id),
      ["admin_low_stock"],
    );
  });
});
