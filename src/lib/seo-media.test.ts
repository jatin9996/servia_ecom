import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resolveSeoImageUrl } from "./seo-media.ts";

describe("resolveSeoImageUrl", () => {
  const siteUrl = "https://seravia.life/";
  const mediaOrigin = "https://api.seravia.life/";

  it("resolves relative /uploads paths against the backend media origin", () => {
    assert.equal(
      resolveSeoImageUrl("/uploads/products/serasoft.jpg", siteUrl, mediaOrigin),
      "https://api.seravia.life/uploads/products/serasoft.jpg",
    );
    assert.equal(
      resolveSeoImageUrl("uploads/products/serashield.jpg", siteUrl, mediaOrigin),
      "https://api.seravia.life/uploads/products/serashield.jpg",
    );
  });

  it("preserves already-absolute HTTP(S) URLs", () => {
    assert.equal(
      resolveSeoImageUrl("https://cdn.seravia.life/p/img.webp", siteUrl, mediaOrigin),
      "https://cdn.seravia.life/p/img.webp",
    );
  });

  it("resolves storefront static paths against siteUrl", () => {
    assert.equal(
      resolveSeoImageUrl("/brand/seravia-logo.png", siteUrl, mediaOrigin),
      "https://seravia.life/brand/seravia-logo.png",
    );
  });

  it("falls back to Seravia logo for missing or unsafe filesystem paths", () => {
    const fallback = "https://seravia.life/brand/seravia-logo.png";
    assert.equal(resolveSeoImageUrl(null, siteUrl, mediaOrigin), fallback);
    assert.equal(resolveSeoImageUrl("", siteUrl, mediaOrigin), fallback);
    assert.equal(resolveSeoImageUrl("/uploads/../../etc/passwd", siteUrl, mediaOrigin), fallback);
    assert.equal(resolveSeoImageUrl("C:\\Users\\secret\\a.jpg", siteUrl, mediaOrigin), fallback);
    assert.equal(resolveSeoImageUrl("file:///etc/hosts", siteUrl, mediaOrigin), fallback);
  });
});
