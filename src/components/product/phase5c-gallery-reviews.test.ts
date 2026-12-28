import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { toCard } from "../../lib/dto.ts";
import type { Product } from "../../lib/types.ts";

const read = (rel: string) =>
  readFileSync(new URL(rel, import.meta.url), "utf8");

function makeProduct(overrides: Partial<Product> = {}): Product {
  return {
    id: "prod-1",
    slug: "test-product",
    name: "Test Product",
    concernLine: "Daily hydration",
    price: 499,
    mrp: 699,
    accent: "#1b4d3e",
    mark: "TP",
    size: "50 mL",
    stock: 10,
    badge: null,
    ratingAvg: 4.5,
    ratingCount: 12,
    category: "moisturiser",
    whenToUse: "AM/PM",
    imageUrl: "https://res.cloudinary.com/demo/image/upload/v1/primary.jpg",
    images: [],
    ingredients: [],
    benefits: [],
    directions: "",
    skinTypes: [],
    concerns: [],
    description: "",
    featured: false,
    active: true,
    ...overrides,
  } as Product;
}

describe("Phase 5C — product cards, unlimited gallery, video, zoom, reviews", () => {
  it("extracts secondaryImageUrl from sorted public non-video photos only", () => {
    const product = makeProduct({
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/v1/primary.jpg", sort: 0, isPublic: true, resourceType: "image" },
        { url: "https://res.cloudinary.com/demo/video/upload/v1/demo.mp4", sort: 1, isPublic: true, resourceType: "video" },
        { url: "https://res.cloudinary.com/demo/image/upload/v1/hidden.jpg", sort: 2, isPublic: false, resourceType: "image" },
        { url: "https://res.cloudinary.com/demo/image/upload/v1/second.jpg", sort: 3, isPublic: true, resourceType: "image" },
      ],
    });
    const card = toCard(product);
    assert.equal(card.imageUrl, "https://res.cloudinary.com/demo/image/upload/v1/primary.jpg");
    assert.equal(card.secondaryImageUrl, "https://res.cloudinary.com/demo/image/upload/v1/second.jpg");
  });

  it("keeps secondaryImageUrl null when only one public image or videos exist", () => {
    const product = makeProduct({
      images: [
        { url: "https://res.cloudinary.com/demo/image/upload/v1/primary.jpg", sort: 0, isPublic: true, resourceType: "image" },
        { url: "https://res.cloudinary.com/demo/video/upload/v1/demo.mp4", sort: 1, isPublic: true, resourceType: "video" },
      ],
    });
    assert.equal(toCard(product).secondaryImageUrl, null);
  });

  it("uses compact card heights, hover cross-fade, and aligned purchase hierarchy", () => {
    const card = read("./card.tsx");
    assert.equal(card.includes("h-[148px]"), true);
    assert.equal(card.includes("sm:h-[185px]"), true);
    assert.equal(card.includes("lg:h-[205px]"), true);
    assert.equal(card.includes("secondaryImageUrl"), true);
    assert.equal(card.includes("lg:group-hover:opacity-100"), true);
    assert.equal(card.includes("line-clamp-2"), true);
    assert.equal(card.includes("No reviews yet"), true);
    assert.equal(card.includes("Save {inr(savings)}"), true);
    assert.equal(card.includes("Out of stock"), true);
    assert.equal(card.includes("Only ${product.stock} left"), true);
    assert.equal(card.includes("AddToBag product={product} compact"), true);
  });

  it("supports unlimited dynamic media gallery with single-image clean mode, scroll strip, video safety, and accessible zoom", () => {
    const gallery = read("./gallery.tsx");
    // No arbitrary slice cap on media array
    assert.equal(/\.slice\(\s*0\s*,\s*\d+/.test(gallery), false);
    assert.equal(gallery.includes("NO arbitrary count cap"), true);
    assert.equal(gallery.includes("item.isPublic === false"), true);
    // Compact responsive stage heights
    assert.equal(gallery.includes("h-[270px]"), true);
    assert.equal(gallery.includes("sm:h-[330px]"), true);
    assert.equal(gallery.includes("lg:h-[395px]"), true);
    // Clean single-image mode hides arrows/strip/counter
    assert.equal(gallery.includes("count > 1"), true);
    assert.equal(gallery.includes("count > 5"), true);
    assert.equal(gallery.includes("scrollIntoView"), true);
    // Video playback safety: no autoplay, preload metadata, poster, unmount on switch
    assert.equal(gallery.includes("autoPlay"), false);
    assert.equal(gallery.includes('preload="metadata"'), true);
    assert.equal(gallery.includes("cloudinaryVideoPosterUrl"), true);
    assert.equal(gallery.includes("key={activeItem.url}"), true);
    assert.equal(gallery.includes("play_circle"), true);
    assert.equal(gallery.includes("formatDuration"), true);
    // Accessible zoom dialog via shared MediaLightbox portal
    const lightbox = read("./media-lightbox.tsx");
    assert.equal(gallery.includes("MediaLightbox"), true);
    assert.equal(lightbox.includes("createPortal"), true);
    assert.equal(lightbox.includes('role="dialog"'), true);
    assert.equal(lightbox.includes('aria-modal="true"'), true);
    assert.equal(lightbox.includes('"Escape"'), true);
    assert.equal(lightbox.includes('"ArrowLeft"'), true);
    assert.equal(lightbox.includes('"ArrowRight"'), true);
    assert.equal(lightbox.includes('document.body.style.overflow = "hidden"'), true);
    assert.equal(gallery.includes("showInfoTabs = true"), true);
  });

  it("provides interactive star filter, sort, clear filters, dates, empty state, and photo lightbox in reviews", () => {
    const reviews = read("./reviews-list.tsx");
    const lightbox = read("./media-lightbox.tsx");
    assert.equal(reviews.includes("No reviews yet"), true);
    assert.equal(reviews.includes("starFilter"), true);
    assert.equal(reviews.includes("aria-pressed={active}"), true);
    assert.equal(reviews.includes("Clear filters"), true);
    assert.equal(reviews.includes("Most recent"), true);
    assert.equal(reviews.includes("Highest rated"), true);
    assert.equal(reviews.includes("Lowest rated"), true);
    assert.equal(reviews.includes("Verified buyers"), true);
    assert.equal(reviews.includes("formatReviewDate"), true);
    assert.equal(reviews.includes("MediaLightbox"), true);
    assert.equal(lightbox.includes('role="dialog"'), true);
    assert.equal(lightbox.includes('"Escape"'), true);
    assert.equal(reviews.includes("pct"), true);
  });

  it("reuses ProductGallery on bundles and uses 2/3/4 column grids across listing surfaces", () => {
    const bundle = read("../../app/(store)/bundles/[slug]/page.tsx");
    assert.equal(bundle.includes("ProductGallery"), true);
    assert.equal(bundle.includes("showInfoTabs={false}"), true);

    const gridPages = [
      "../../app/(store)/shop/page.tsx",
      "../../app/(store)/search/page.tsx",
      "../../app/(store)/concern/[slug]/page.tsx",
      "../../app/(store)/shop/[slug]/page.tsx",
      "./recently-viewed.tsx",
    ];
    for (const rel of gridPages) {
      const content = read(rel);
      assert.equal(content.includes("grid-cols-2"), true, `${rel} should show 2 columns on mobile`);
      assert.equal(content.includes("lg:grid-cols-4"), true, `${rel} should show 4 columns on desktop`);
    }

    const pdp = read("../../app/(store)/shop/[slug]/page.tsx");
    assert.equal(pdp.includes("lg:col-span-5"), true);
    assert.equal(pdp.includes("lg:col-span-7"), true);
    assert.equal(pdp.includes("createdAt"), true);
  });

  it("guards admin product media primary selection against videos and hidden items", () => {
    const manager = read("../admin/product-image-manager.tsx");
    assert.equal(manager.includes("!isVideoItem(item) && item.isPublic !== false"), true);
    assert.equal(manager.includes("Recommended 2 images and 1 optional video"), false);
  });
});
