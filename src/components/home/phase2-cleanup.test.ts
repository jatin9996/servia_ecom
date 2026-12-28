import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), "utf8");

describe("Pre-Launch Phase 2 — demo content removal & dynamic API wiring", () => {
  it("connects homepage combos to live /bundles API and hides when empty or unpublished", () => {
    const home = read("../../app/(store)/page.tsx");
    const combos = read("./landing-combos.tsx");
    const data = read("../../server/data.ts");

    assert.equal(home.includes('from "@/lib/bundles"'), false);
    assert.equal(home.includes("listPublishedBundles()"), true);
    assert.equal(home.includes("<LandingCombos bundles={orderedBundles} />"), true);

    assert.equal(data.includes('nestFetch<Bundle[]>("/bundles")'), true);
    assert.equal(data.includes("bundle.active && !bundle.archivedAt"), true);
    assert.match(data, /catch\s*\{\s*return \[\];\s*\}/);

    assert.equal(combos.includes("if (published.length === 0) return null;"), true);
    assert.equal(combos.includes("href={`/bundles/${bundle.slug}`}"), true);
    assert.equal(combos.includes("bundle.sellingPrice"), true);
    assert.equal(combos.includes("bundle.combinedMrp"), true);
    assert.equal(combos.includes("bundle.savings"), true);
    assert.equal(combos.includes("bundle.availableQty"), true);
  });

  it("removes fictional doctors and demo skincare routines from homepage", () => {
    const home = read("../../app/(store)/page.tsx");
    const doctors = read("./landing-doctors.tsx");
    const routine = read("./landing-routine.tsx");

    assert.equal(home.includes("<LandingDoctors"), false);
    assert.equal(home.includes("<LandingRoutine"), false);

    assert.equal(doctors.includes("Dr. Elena Rostova"), false);
    assert.equal(doctors.includes("Dr. Marcus Vance"), false);
    assert.equal(doctors.includes("return null;"), true);

    for (const demoSlug of [
      "vitamin-c-15",
      "ceramide-barrier-cream",
      "spf-50-fluid",
      "azelaic-10",
      "retinol-0-3",
      "WELCOME10",
    ]) {
      assert.equal(routine.includes(demoSlug), false, `routine should not include ${demoSlug}`);
    }
    assert.equal(routine.includes("if (resolved.length === 0) return null;"), true);
  });

  it("removes fake coupon suggestions while preserving manual coupon entry", () => {
    const checkout = read("../checkout/checkout-form.tsx");
    const cart = read("../../app/(store)/cart/page.tsx");
    const pdp = read("../../app/(store)/shop/[slug]/page.tsx");
    const bundleCard = read("../product/bundle-card.tsx");
    const layout = read("../../app/(store)/layout.tsx");

    for (const code of ["WELCOME10", "CLINIC200", "SPF50"]) {
      assert.equal(checkout.includes(code), false, `checkout should not hardcode ${code}`);
      assert.equal(cart.includes(code), false, `cart should not hardcode ${code}`);
      assert.equal(pdp.includes(code), false, `pdp should not hardcode ${code}`);
      assert.equal(bundleCard.includes(code), false, `bundle-card should not hardcode ${code}`);
    }
    assert.equal(checkout.includes("applyCoupon"), true);
    assert.equal(checkout.includes('placeholder="Enter code"'), true);
    assert.equal(layout.includes("UPSELL_SLUGS"), false);
  });

  it("uses actual offer.imageUrl in hero slides and cleans announcement bar fallbacks", () => {
    const heroSlides = read("./hero-slides.ts");
    const announcement = read("../promo/promo-announcement.tsx");
    const header = read("../site/header.tsx");

    assert.equal(heroSlides.includes("resolveOfferSlideImage(offer.imageUrl"), true);
    assert.equal(heroSlides.includes("cloudinaryDeliveryUrl(value, variant)"), true);
    assert.equal(heroSlides.includes("isOfferCurrentlyActive"), true);

    assert.equal(announcement.includes("WELCOME10"), false);
    assert.equal(announcement.includes("₹499"), false);
    assert.equal(announcement.includes("if (messages.length === 0) return null;"), true);
    assert.equal(announcement.includes('cache: "no-store"'), true);
    assert.equal(header.includes("bg-on-surface px-3 py-2"), false);
  });
});
