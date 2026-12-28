import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), "utf8");

describe("Pre-Launch Phase 4 — Dynamic Homepage, Banners & Media Management", () => {
  it("removes Stitch mockup fallbacks from hero, promo, gallery, and philosophy", () => {
    const heroSlides = read("./hero-slides.ts");
    const promo = read("./landing-promo.tsx");
    const gallery = read("./landing-gallery.tsx");
    const home = read("../../app/(store)/page.tsx");

    assert.equal(heroSlides.includes("/stitch/storefront/"), false);
    assert.equal(promo.includes("/stitch/storefront/"), false);
    assert.equal(gallery.includes("/stitch/storefront/"), false);
    assert.equal(home.includes("/stitch/storefront/"), false);
  });

  it("enforces hero carousel precedence: banners -> active offers with valid image -> empty", () => {
    const promo = read("./hero-promotions.tsx");
    const slides = read("./hero-slides.ts");
    const banner = read("./hero-banner.tsx");

    assert.equal(promo.includes("slidesFromBanners(initialBanners)"), true);
    assert.equal(promo.includes("slidesFromOffers(offers)"), true);
    assert.equal(promo.includes("if (slides.length === 0 && offers.length === 0) return null;"), true);
    assert.equal(slides.includes("resolveOfferSlideImage(banner.mobileImageUrl"), true);
    assert.equal(slides.includes("mobileBanner"), true);
    assert.equal(banner.includes("hasOverlayText"), true);
    assert.equal(banner.includes("count > 1"), true);
  });

  it("wires media library picker in OfferForm, HeroBannersAdmin, and HomepageContentForm", () => {
    const offerForm = read("../admin/offer-form.tsx");
    const bannersAdmin = read("../admin/hero-banners-admin.tsx");
    const homeContent = read("../admin/homepage-content-form.tsx");
    const tabs = read("../admin/content-tabs.tsx");

    assert.equal(offerForm.includes("MediaPickerButton"), true);
    assert.equal(bannersAdmin.includes("MediaPickerButton"), true);
    assert.equal(homeContent.includes("MediaPickerButton"), true);
    assert.equal(tabs.includes("/admin/content/banners"), true);
    assert.equal(tabs.includes("/admin/content/homepage"), true);
  });

  it("wires featured product and bundle selection on homepage while keeping visibility toggles", () => {
    const home = read("../../app/(store)/page.tsx");
    assert.equal(home.includes("listActiveBanners()"), true);
    assert.equal(home.includes("featuredProductIds"), true);
    assert.equal(home.includes("featuredBundleIds"), true);
    assert.equal(home.includes("showPromoSection"), true);
    assert.equal(home.includes("showGallerySection"), true);
  });
});
