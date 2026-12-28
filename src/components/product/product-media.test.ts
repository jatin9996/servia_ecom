import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), "utf8");

describe("real product image integration", () => {
  it("renders real product images with fallback inside ProductCard and ProductGallery", () => {
    const card = read("./card.tsx");
    const gallery = read("./gallery.tsx");
    const media = read("./product-media.tsx");

    assert.equal(card.includes("ProductMedia"), true);
    assert.equal(card.includes("product.imageUrl"), true);
    assert.equal(gallery.includes("ProductMedia"), true);
    assert.equal(gallery.includes("orderedMedia"), true);
    assert.equal(media.includes("next/image"), true);
    assert.equal(media.includes("Bottle"), true);
    assert.equal(media.includes("onError"), true);
  });

  it("removes generic Stitch mockup fallbacks from product detail page metadata", () => {
    const pdp = read("../../app/(store)/shop/[slug]/page.tsx");
    assert.equal(pdp.includes("/stitch/storefront/image_1.png"), false);
    assert.equal(pdp.includes("images={product.images ?? []}"), true);
  });

  it("provides full upload, library picker, ordering, primary, replace, and delete controls in admin", () => {
    const manager = read("../admin/product-image-manager.tsx");
    const form = read("../admin/product-form.tsx");

    assert.equal(manager.includes("/api/admin/media/products"), true);
    assert.equal(manager.includes("signedDirectImageUpload"), true);
    assert.equal(manager.includes("/api/admin/media/products/dedupe"), true);
    assert.equal(manager.includes("Media Library"), true);
    assert.equal(manager.includes("Already added"), true);
    assert.equal(manager.includes("Use as primary"), true);
    assert.equal(manager.includes("Set primary"), true);
    assert.equal(manager.includes("Replace"), true);
    assert.equal(manager.includes("Remove"), true);
    assert.equal(form.includes("ProductImageManager"), true);
    assert.equal(form.includes("PERMITTED_GST_PERCENTS"), true);
    assert.equal(form.includes("Basic Information"), true);
    assert.equal(form.includes("Pricing & Tax"), true);
    assert.equal(form.includes("Product Information"), true);
    assert.equal(form.includes("Image Gallery"), true);
    assert.equal(form.includes("Inventory"), true);
    assert.equal(form.includes("Shipping Measurements"), true);
    assert.equal(form.includes("Publication Status"), true);
  });

  it("uses ProductMedia across all customer-facing Phase 2D storefront components and propagates imageUrl", () => {
    const files = [
      "../cart/drawer.tsx",
      "../checkout/checkout-form.tsx",
      "../../app/(store)/cart/page.tsx",
      "./quick-view.tsx",
      "./bundle-card.tsx",
      "../home/landing-ingredients.tsx",
      "../home/landing-routine.tsx",
      "../routine/quiz.tsx",
      "../site/header.tsx",
    ];
    for (const rel of files) {
      const content = read(rel);
      assert.equal(content.includes("ProductMedia"), true, `${rel} should render ProductMedia`);
      assert.equal(
        content.includes('from "@/components/product/bottle"'),
        false,
        `${rel} should no longer import Bottle directly`,
      );
    }

    const home = read("../../app/(store)/page.tsx");
    assert.equal(home.includes("imageUrl: product.imageUrl || product.images?.[0]?.url || null"), true);

    const cartCtx = read("../cart/cart-context.tsx");
    assert.equal(cartCtx.includes("imageUrl: item.imageUrl ?? entry.imageUrl"), true);

    const pdp = read("../../app/(store)/shop/[slug]/page.tsx");
    assert.equal(pdp.includes("resolveSeoImageUrl"), true);
    assert.equal(pdp.includes("mediaOrigin()"), true);
  });
});
