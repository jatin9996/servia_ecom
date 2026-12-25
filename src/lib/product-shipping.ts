export const PERMITTED_GST_PERCENTS = [0, 5, 12, 18, 28] as const;

export function isValidHsn(hsn?: string | null) {
  return /^\d{4}(\d{2}){0,2}$/.test((hsn || "").trim());
}

export function isPermittedGst(gstPercent?: number | null) {
  return PERMITTED_GST_PERCENTS.includes(
    Number(gstPercent) as (typeof PERMITTED_GST_PERCENTS)[number],
  );
}

export function measurementsComplete(input: {
  weightGrams?: number | null;
  lengthCm?: number | null;
  breadthCm?: number | null;
  heightCm?: number | null;
}) {
  return (
    (input.weightGrams ?? 0) > 0 &&
    (input.lengthCm ?? 0) > 0 &&
    (input.breadthCm ?? 0) > 0 &&
    (input.heightCm ?? 0) > 0
  );
}
