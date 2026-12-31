export type EmailPreviewPayload = {
  template: string;
  html: string;
  text: string;
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === "object" ? (value as Record<string, unknown>) : null;
}

export function parseEmailPreviewResponse(payload: unknown): EmailPreviewPayload | null {
  const root = asRecord(payload);
  if (!root) return null;
  const nested = asRecord(root.data);
  const source =
    typeof root.html === "string" || typeof root.text === "string"
      ? root
      : nested;
  if (!source) return null;
  const html = typeof source.html === "string" ? source.html : "";
  const text = typeof source.text === "string" ? source.text : "";
  const template = typeof source.template === "string" ? source.template : "";
  if (!html && !text) return null;
  return { template, html, text };
}
