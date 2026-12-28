export type MediaFolder =
  | "products"
  | "categories"
  | "banners"
  | "collections"
  | "ingredients"
  | "blogs"
  | "reviews"
  | "users"
  | "branding"
  | "videos"
  | "combos"
  | "miscellaneous";

export type MediaResourceType = "image" | "video";

export type UploadedMediaInfo = {
  secureUrl: string;
  publicId: string;
  resourceType: MediaResourceType;
  format: string;
  width: number | null;
  height: number | null;
  bytes: number;
  originalFilename: string;
  duration: number | null;
  version: number | null;
  folder: string;
  sha256?: string | null;
};

export type SignedUploadResponse = {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: string;
  publicId: string;
  resourceType: MediaResourceType;
  maxBytes: number;
  allowedFormats: string[];
  allowedFormatsParam: string;
  context: string;
  overwrite: 0;
  uploadUrl: string;
  expiresInSeconds: number;
};

export const MAX_PRODUCT_GALLERY_IMAGES = 10;
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
