export type ImageDeliveryVariant =
  | "card"
  | "listing"
  | "detail"
  | "thumbnail"
  | "category"
  | "banner"
  | "mobileBanner"
  | "original";

const VARIANT_TRANSFORMS: Record<ImageDeliveryVariant, string> = {
  card: "f_auto,q_auto,w_400,c_limit",
  listing: "f_auto,q_auto,w_400,c_limit",
  detail: "f_auto,q_auto,w_1000,c_limit",
  thumbnail: "f_auto,q_auto,w_150,c_limit",
  category: "f_auto,q_auto,w_600,c_limit",
  banner: "f_auto,q_auto,w_1920,c_limit",
  mobileBanner: "f_auto,q_auto,w_768,c_limit",
  original: "",
};

const CLOUDINARY_HOST_PREFIX = "https://res.cloudinary.com/";
const UPLOAD_MARKER = "/image/upload/";

/**
 * Applies Cloudinary Free-plan-friendly delivery transforms (`f_auto,q_auto,c_limit`)
 * only to verified `https://res.cloudinary.com/.../image/upload/...` URLs.
 * Local `/uploads/...` URLs and already-transformed URLs pass through untouched.
 */
export function cloudinaryVideoPosterUrl(url: string | null | undefined): string {
  if (!url) return "";
  if (!url.startsWith(CLOUDINARY_HOST_PREFIX) || !url.includes("/video/upload/")) {
    return "";
  }
  const withTransform = url.includes("/video/upload/so_")
    ? url
    : url.replace("/video/upload/", "/video/upload/so_0,f_jpg/");
  return withTransform.replace(/\.(mp4|webm|mov)(\?|$)/i, ".jpg$2");
}

export function cloudinaryDeliveryUrl(
  url: string | null | undefined,
  variant: ImageDeliveryVariant = "card",
): string {
  if (!url) return "";
  const transform = VARIANT_TRANSFORMS[variant];
  if (!transform || !url.startsWith(CLOUDINARY_HOST_PREFIX)) return url;

  const markerIndex = url.indexOf(UPLOAD_MARKER);
  if (markerIndex === -1) return url;

  const rest = url.slice(markerIndex + UPLOAD_MARKER.length);
  // Avoid double-applying transformations when a transformation segment already exists
  if (/^(?:[a-z]+_[^/]+,?)+(\/|$)/.test(rest)) {
    return url;
  }

  return `${url.slice(0, markerIndex + UPLOAD_MARKER.length)}${transform}/${rest}`;
}
