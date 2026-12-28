export const DIAGNOSTIC_CHECK_LABELS = [
  ["credentialsConfigured", "Credentials configured"],
  ["accountAuthentication", "Account authentication"],
  ["apiTokenReceived", "API token received"],
  ["pickupLocationsFetched", "Pickup locations fetched"],
  ["configuredPickupNickname", "Configured pickup nickname"],
  ["pickupPinVerification", "Pickup PIN verification"],
  ["courierServiceability", "Courier serviceability"],
  ["courierAvailability", "Courier availability"],
  ["trackingApi", "Tracking API"],
  ["walletBalance", "Wallet balance"],
] as const;

export const READINESS_CHECK_LABELS = [
  ["authentication", "Shiprocket authentication"],
  ["registeredPickupLocation", "Registered pickup location"],
  ["pickupConfiguration", "Pickup configuration"],
  ["pickupPinMatch", "Pickup PIN match"],
  ["walletBalance", "Wallet balance"],
  ["serviceabilityVerification", "Serviceability verification"],
  ["liveShipmentReadiness", "Live shipment readiness"],
] as const;

export const DIAGNOSTIC_STATUSES = [
  "PASS",
  "FAIL",
  "MATCH",
  "MISMATCH",
  "AVAILABLE",
  "UNAVAILABLE",
  "NOT TESTED",
  "BLOCKED",
  "NEEDS ATTENTION",
  "READY",
] as const;

export function diagnosticContainsSecret(payload: unknown) {
  const text = JSON.stringify(payload ?? {});
  return (
    /"token"\s*:/i.test(text) ||
    /"password"\s*:/i.test(text) ||
    /Bearer\s+[A-Za-z0-9._-]+/.test(text)
  );
}
