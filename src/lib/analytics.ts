export type AnalyticsEventName =
  | "view_item"
  | "add_to_cart"
  | "begin_checkout"
  | "purchase";

declare global {
  interface Window {
    dataLayer?: Record<string, unknown>[];
  }
}

export function trackEvent(
  event: AnalyticsEventName,
  payload: Record<string, unknown>
) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer?.push({ event, ...payload });
    window.dispatchEvent(
      new CustomEvent("seravia:analytics", { detail: { event, ...payload } })
    );
  } catch {
    // No-op if analytics listeners fail
  }
}
