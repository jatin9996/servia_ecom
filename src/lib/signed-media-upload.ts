import type { SignedUploadResponse, UploadedMediaInfo } from "@/types/media";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const ALLOWED_MIME = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
]);

export async function sha256Hex(file: Blob): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", await file.arrayBuffer());
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export async function assertBrowserImageFile(file: File): Promise<void> {
  const name = file.name.toLowerCase();
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
  if (!ALLOWED_EXT.has(ext) || (file.type && !ALLOWED_MIME.has(file.type))) {
    throw new Error("Unsupported image format. Allowed: JPG, JPEG, PNG, WEBP, AVIF.");
  }
  if (file.size <= 0) throw new Error("Uploaded file is empty.");
  if (file.size > MAX_IMAGE_BYTES) {
    throw new Error("Image exceeds the 5 MB maximum size limit.");
  }
  const header = new Uint8Array(await file.slice(0, 16).arrayBuffer());
  const isJpeg = header[0] === 0xff && header[1] === 0xd8 && header[2] === 0xff;
  const isPng =
    header[0] === 0x89 && header[1] === 0x50 && header[2] === 0x4e && header[3] === 0x47;
  const isWebp =
    header[0] === 0x52 &&
    header[1] === 0x49 &&
    header[2] === 0x46 &&
    header[3] === 0x46 &&
    header[8] === 0x57 &&
    header[9] === 0x45 &&
    header[10] === 0x42 &&
    header[11] === 0x50;
  const isAvif =
    header[4] === 0x66 &&
    header[5] === 0x74 &&
    header[6] === 0x79 &&
    header[7] === 0x70;
  if (!isJpeg && !isPng && !isWebp && !isAvif) {
    throw new Error("Invalid image file signature. File contents do not match an allowed format.");
  }
}

function isTransientUploadFailure(error: unknown): boolean {
  const status = (error as Error & { status?: number }).status;
  if (typeof status === "number") {
    return status === 408 || status === 429 || status >= 500;
  }
  return true;
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function signedDirectImageUploadOnce(file: File): Promise<UploadedMediaInfo> {
  const signatureResponse = await fetch("/api/media/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder: "products",
      resourceType: "image",
      filename: file.name,
    }),
  });
  const signed = (await signatureResponse.json().catch(() => null)) as
    | (SignedUploadResponse & { error?: string })
    | null;
  if (!signatureResponse.ok || !signed?.signature) {
    const error = new Error(signed?.error || "Could not create a signed upload.");
    (error as Error & { status?: number }).status = signatureResponse.status;
    throw error;
  }
  if (file.size > signed.maxBytes) {
    throw new Error("Image exceeds the signed upload size limit.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signed.apiKey);
  formData.append("timestamp", String(signed.timestamp));
  formData.append("signature", signed.signature);
  formData.append("folder", signed.folder);
  formData.append("public_id", signed.publicId);
  formData.append("overwrite", "0");
  formData.append("allowed_formats", signed.allowedFormatsParam);
  formData.append("context", signed.context);

  const uploadResponse = await fetch(signed.uploadUrl, {
    method: "POST",
    body: formData,
  });
  const uploaded = (await uploadResponse.json().catch(() => null)) as {
    public_id?: string;
    error?: { message?: string };
  } | null;
  if (!uploadResponse.ok || !uploaded?.public_id) {
    const error = new Error(uploaded?.error?.message || "Direct Cloudinary upload failed.");
    (error as Error & { status?: number }).status = uploadResponse.status || 502;
    throw error;
  }

  const confirmResponse = await fetch("/api/media/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      publicId: uploaded.public_id,
      resourceType: "image",
      originalFilename: file.name,
      timestamp: signed.timestamp,
    }),
  });
  const confirmed = (await confirmResponse.json().catch(() => null)) as
    | (UploadedMediaInfo & { error?: string })
    | null;
  if (!confirmResponse.ok || !confirmed?.secureUrl) {
    const error = new Error(confirmed?.error || "Upload confirmation failed.");
    (error as Error & { status?: number }).status = confirmResponse.status || 400;
    throw error;
  }
  return confirmed;
}

export async function signedDirectImageUpload(file: File): Promise<UploadedMediaInfo> {
  await assertBrowserImageFile(file);
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await signedDirectImageUploadOnce(file);
    } catch (error) {
      lastError = error;
      if (attempt === 2 || !isTransientUploadFailure(error)) {
        throw error;
      }
      await sleep(250 * (attempt + 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Direct Cloudinary upload failed.");
}

const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
const ALLOWED_VIDEO_EXT = new Set([".mp4", ".webm"]);
const ALLOWED_VIDEO_MIME = new Set(["video/mp4", "video/webm"]);

export async function assertBrowserVideoFile(file: File): Promise<void> {
  const name = file.name.toLowerCase();
  const ext = name.includes(".") ? name.slice(name.lastIndexOf(".")) : "";
  if (!ALLOWED_VIDEO_EXT.has(ext) || (file.type && !ALLOWED_VIDEO_MIME.has(file.type))) {
    throw new Error("Unsupported video format. Allowed: MP4, WEBM.");
  }
  if (file.size <= 0) throw new Error("Uploaded file is empty.");
  if (file.size > MAX_VIDEO_BYTES) {
    throw new Error("Video exceeds the 20 MB maximum size limit.");
  }
  const header = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isMp4 =
    header[4] === 0x66 && header[5] === 0x74 && header[6] === 0x79 && header[7] === 0x70;
  const isWebm = header[0] === 0x1a && header[1] === 0x45 && header[2] === 0xdf && header[3] === 0xa3;
  if (!isMp4 && !isWebm) {
    throw new Error("Invalid video file signature. File contents do not match an allowed format.");
  }
}

async function signedDirectVideoUploadOnce(file: File): Promise<UploadedMediaInfo> {
  const signatureResponse = await fetch("/api/media/signature", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder: "videos",
      resourceType: "video",
      filename: file.name,
    }),
  });
  const signed = (await signatureResponse.json().catch(() => null)) as
    | (SignedUploadResponse & { error?: string })
    | null;
  if (!signatureResponse.ok || !signed?.signature) {
    const error = new Error(signed?.error || "Could not create a signed upload.");
    (error as Error & { status?: number }).status = signatureResponse.status;
    throw error;
  }
  if (file.size > signed.maxBytes) {
    throw new Error("Video exceeds the signed upload size limit.");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", signed.apiKey);
  formData.append("timestamp", String(signed.timestamp));
  formData.append("signature", signed.signature);
  formData.append("folder", signed.folder);
  formData.append("public_id", signed.publicId);
  formData.append("overwrite", "0");
  formData.append("allowed_formats", signed.allowedFormatsParam);
  formData.append("context", signed.context);

  const uploadResponse = await fetch(signed.uploadUrl, {
    method: "POST",
    body: formData,
  });
  const uploaded = (await uploadResponse.json().catch(() => null)) as {
    public_id?: string;
    error?: { message?: string };
  } | null;
  if (!uploadResponse.ok || !uploaded?.public_id) {
    const error = new Error(uploaded?.error?.message || "Direct Cloudinary upload failed.");
    (error as Error & { status?: number }).status = uploadResponse.status || 502;
    throw error;
  }

  const confirmResponse = await fetch("/api/media/confirm", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      publicId: uploaded.public_id,
      resourceType: "video",
      originalFilename: file.name,
      timestamp: signed.timestamp,
    }),
  });
  const confirmed = (await confirmResponse.json().catch(() => null)) as
    | (UploadedMediaInfo & { error?: string })
    | null;
  if (!confirmResponse.ok || !confirmed?.secureUrl) {
    const error = new Error(confirmed?.error || "Upload confirmation failed.");
    (error as Error & { status?: number }).status = confirmResponse.status || 400;
    throw error;
  }
  return confirmed;
}

export async function signedDirectVideoUpload(file: File): Promise<UploadedMediaInfo> {
  await assertBrowserVideoFile(file);
  let lastError: unknown;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await signedDirectVideoUploadOnce(file);
    } catch (error) {
      lastError = error;
      if (attempt === 2 || !isTransientUploadFailure(error)) {
        throw error;
      }
      await sleep(250 * (attempt + 1));
    }
  }
  throw lastError instanceof Error ? lastError : new Error("Direct Cloudinary upload failed.");
}
