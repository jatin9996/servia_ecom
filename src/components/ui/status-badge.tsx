export type SemanticStatusTone =
  | "success"
  | "warning"
  | "error"
  | "info"
  | "neutral";

const TONE_CLASSES: Record<SemanticStatusTone, string> = {
  success: "border-success/30 bg-success/10 text-success",
  warning: "border-secondary/40 bg-secondary/10 text-secondary",
  error: "border-error/30 bg-error/10 text-error",
  info: "border-primary/25 bg-primary/5 text-primary",
  neutral: "border-outline-variant bg-surface-low text-on-surface-variant",
};

export function statusToneFor(raw?: string | null): SemanticStatusTone {
  const value = String(raw ?? "").trim().toUpperCase();
  if (
    ["PASS", "MATCH", "READY", "ACTIVE", "VERIFIED", "CONNECTED", "AVAILABLE", "COMPLETED", "DELIVERED", "PAID", "APPROVED", "REFUNDED", "SENT"].includes(value)
  ) {
    return "success";
  }
  if (
    ["NEEDS ATTENTION", "ACTION REQUIRED", "PENDING", "PROCESSING", "AWAITING VERIFICATION", "CONFIGURATION REQUIRED", "INSUFFICIENT BALANCE", "PARTIALLY_REFUNDED", "REQUESTED", "PREVIEW", "SIMULATED", "INPUT REQUIRED", "PICKUP_SCHEDULED"].includes(value)
  ) {
    return "warning";
  }
  if (
    ["FAIL", "FAILED", "MISMATCH", "BLOCKED", "ERROR", "UNAVAILABLE", "CANCELLED", "REJECTED", "RTO"].includes(value)
  ) {
    return "error";
  }
  if (["IN_TRANSIT", "SHIPPED", "PACKED", "CONFIRMED", "AWB_ASSIGNED"].includes(value)) {
    return "info";
  }
  return "neutral";
}

export function humanizeStatus(raw?: string | null): string {
  const value = String(raw ?? "").trim().toUpperCase();
  const map: Record<string, string> = {
    PASS: "Verified",
    MATCH: "Matched",
    READY: "Ready",
    FAIL: "Action required",
    MISMATCH: "Mismatch",
    BLOCKED: "Blocked",
    AVAILABLE: "Available",
    UNAVAILABLE: "Unavailable",
    "NOT TESTED": "Not verified",
    "NEEDS ATTENTION": "Action required",
    SKIPPED: "Skipped",
    "INPUT REQUIRED": "Input required",
    SIMULATED: "Preview",
    SENT: "Sent",
    PENDING: "Pending",
    FAILED: "Failed",
    PAID: "Paid",
    COD: "Cash on delivery",
    DELIVERED: "Delivered",
    CANCELLED: "Cancelled",
    APPROVED: "Approved",
    REJECTED: "Rejected",
    REFUNDED: "Refunded",
    REQUESTED: "Requested",
    CONFIRMED: "Confirmed",
    PACKED: "Packed",
    SHIPPED: "Shipped",
    IN_TRANSIT: "In transit",
  };
  if (map[value]) return map[value];
  if (!value) return "Unknown";
  return value
    .replace(/_/g, " ")
    .toLowerCase()
    .replace(/^\w/, (ch) => ch.toUpperCase());
}

export function StatusBadge({
  status,
  label,
  tone,
  className = "",
}: {
  status?: string | null;
  label?: string;
  tone?: SemanticStatusTone;
  className?: string;
}) {
  const resolvedTone = tone ?? statusToneFor(status);
  const text = label ?? humanizeStatus(status);
  return (
    <span
      className={`inline-flex items-center whitespace-nowrap rounded-full border px-2.5 py-0.5 font-label text-label-sm font-medium leading-tight ${TONE_CLASSES[resolvedTone]} ${className}`}
    >
      {text}
    </span>
  );
}
