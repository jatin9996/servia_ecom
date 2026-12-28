import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), "utf8");

describe("Pre-Launch Phase 3 — Store Settings, CMS Pages & Phase 2 fixes", () => {
  it("removes broken Routine /#regimen link from header navigation", () => {
    const header = read("./header.tsx");
    assert.equal(header.includes('href="/#regimen"'), false);
    assert.equal(header.includes("showAnnouncement"), true);
  });

  it("renders footer & contact dynamically from StoreSettings without placeholder notices", () => {
    const footer = read("./footer.tsx");
    const contact = read("../../app/(store)/contact/page.tsx");

    assert.equal(footer.includes("Follow Seravia on social when profiles go live"), false);
    assert.equal(footer.includes("mailto:"), true);
    assert.equal(footer.includes("tel:"), true);
    assert.equal(footer.includes("https://wa.me/"), true);

    assert.equal(
      contact.includes("Phone and registered address will appear here once published"),
      false,
    );
    assert.equal(contact.includes("getStoreSettings()"), true);
    assert.equal(contact.includes("getPublishedPage(\"contact\")"), true);
    assert.equal(contact.includes("<ContactForm"), true);
  });

  it("connects policy & info pages to CmsPage with force-dynamic and safe text rendering", () => {
    const body = read("./cms-page-body.tsx");
    assert.equal(body.includes("dangerouslySetInnerHTML"), false);

    for (const page of ["about", "faq", "terms", "privacy", "shipping", "returns", "disclaimer", "why-seravia", "guide"]) {
      const content = read(`../../app/(store)/${page}/page.tsx`);
      assert.equal(content.includes('dynamic = "force-dynamic"'), true, `${page} should be force-dynamic`);
      assert.equal(content.includes(`getPublishedPage("${page}")`), true, `${page} should fetch CMS`);
    }
  });

  it("wires homepage visibility flags and removes legacy demo slugs from cart & routine", () => {
    const home = read("../../app/(store)/page.tsx");
    assert.equal(home.includes("showProductsSection"), true);
    assert.equal(home.includes("showCombosSection"), true);
    assert.equal(home.includes("showIngredientsSection"), true);
    assert.equal(home.includes("showPromoSection"), true);
    assert.equal(home.includes("showGallerySection"), true);
    assert.equal(home.includes("showNewsletterSection"), true);

    const quiz = read("../routine/quiz.tsx");
    const guide = read("../routine/layering-guide.tsx");
    const cart = read("../../app/(store)/cart/page.tsx");
    const drawer = read("../cart/drawer.tsx");
    for (const slug of ["amino-cleanser", "vitamin-c-15", "ceramide-barrier-cream", "spf-50-fluid", "retinol-0-3"]) {
      assert.equal(quiz.includes(slug), false);
      assert.equal(guide.includes(slug), false);
      assert.equal(cart.includes(slug), false);
      assert.equal(drawer.includes(slug), false);
    }
  });
});
