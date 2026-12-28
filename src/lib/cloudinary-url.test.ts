import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cloudinaryDeliveryUrl, cloudinaryVideoPosterUrl } from "./cloudinary-url.ts";

describe("cloudinaryDeliveryUrl", () => {
  const sample =
    "https://res.cloudinary.com/bghhejsu/image/upload/v1700000000/servia/production/products/img.jpg";

  it("injects optimized f_auto,q_auto transforms per Phase 9 preset", () => {
    assert.equal(
      cloudinaryDeliveryUrl(sample, "listing"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_400,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "card"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_400,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "detail"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_1000,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "thumbnail"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_150,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "category"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_600,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "banner"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_1920,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(
      cloudinaryDeliveryUrl(sample, "mobileBanner"),
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto,w_768,c_limit/v1700000000/servia/production/products/img.jpg",
    );
    assert.equal(cloudinaryDeliveryUrl(sample, "original"), sample);
  });

  it("passes local URLs, empty values, and already-transformed URLs through untouched", () => {
    assert.equal(cloudinaryDeliveryUrl("/uploads/products/a.jpg", "card"), "/uploads/products/a.jpg");
    assert.equal(cloudinaryDeliveryUrl("", "card"), "");
    assert.equal(cloudinaryDeliveryUrl(null, "card"), "");
    const transformed =
      "https://res.cloudinary.com/bghhejsu/image/upload/f_auto,q_auto/v1/servia/a.jpg";
    assert.equal(cloudinaryDeliveryUrl(transformed, "card"), transformed);
  });
});

describe("cloudinaryVideoPosterUrl", () => {
  it("builds a first-frame jpg poster for Cloudinary videos", () => {
    assert.equal(
      cloudinaryVideoPosterUrl(
        "https://res.cloudinary.com/bghhejsu/video/upload/v1/seravia/development/videos/clip.mp4",
      ),
      "https://res.cloudinary.com/bghhejsu/video/upload/so_0,f_jpg/v1/seravia/development/videos/clip.jpg",
    );
  });

  it("returns empty string for local /uploads video paths so they are never used as relative poster images", () => {
    assert.equal(cloudinaryVideoPosterUrl("/uploads/products/vid-123.mp4"), "");
    assert.equal(cloudinaryVideoPosterUrl("/uploads/products/vid-123.webm"), "");
    assert.equal(cloudinaryVideoPosterUrl(null), "");
  });
});
