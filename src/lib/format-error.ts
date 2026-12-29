const ENV_VAR_PATTERN =
  /\b(NODE_ENV|APP_ENV|PAYMENTS_MODE|SHIPPING_MODE|NOTIFICATIONS_MODE|PHONE_AUTH_MODE|GOKWIK_ENABLED|ALLOW_SIMULATED_INTEGRATIONS|SHIPROCKET_[A-Z0-9_]+|RAZORPAY_[A-Z0-9_]+|SMTP_[A-Z0-9_]+|DATABASE_URL|DIRECT_URL|CLOUDINARY_[A-Z0-9_]+)\b/;

export function formatUserError(
  raw: unknown,
  fallback = "We could not complete this request. Please try again.",
): string {
  if (raw === null || raw === undefined) return fallback;
  let text = "";
  if (typeof raw === "string") {
    text = raw.trim();
  } else if (raw instanceof Error) {
    text = raw.message.trim();
  } else if (typeof raw === "object") {
    const obj = raw as Record<string, unknown>;
    if (typeof obj.error === "string") text = obj.error.trim();
    else if (typeof obj.message === "string") text = obj.message.trim();
  }
  if (!text) return fallback;

  // Reject raw JSON payloads, stack traces, SQL/Prisma dumps
  if (
    /^[[{]/.test(text) ||
    /\bat\s+\S+\s+\(.*:\d+:\d+\)/.test(text) ||
    /PrismaClient|ECONNREFUSED|ENOTFOUND|SQLSTATE|stack trace/i.test(text)
  ) {
    return fallback;
  }

  // Replace raw HTTP status code / environment variable leaks with clear business copy
  if (ENV_VAR_PATTERN.test(text)) {
    return "Account configuration is incomplete. Please update the settings or contact support.";
  }

  return text
    .replace(/\bHTTP\s*[45]\d{2}\b[:\s-]*/gi, "")
    .replace(/\bApplication\s+HTTP\s*\d{3}\.?/gi, "")
    .replace(/\bShiprocket\s+HTTP\s*\d{3}\.?/gi, "")
    .replace(/\s{2,}/g, " ")
    .trim() || fallback;
}

export function formatInrAmount(value: number | string | null | undefined): string {
  if (value === null || value === undefined || value === "") return "Unavailable";
  const num = Number(value);
  if (!Number.isFinite(num)) return "Unavailable";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: Number.isInteger(num) ? 0 : 2,
  }).format(num);
}
