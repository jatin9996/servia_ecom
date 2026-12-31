export type EmailTemplateRow = {
  id: string;
  displayName: string;
  description?: string;
  category: string;
  audience: "customer" | "admin" | string;
  previewAvailable?: boolean;
  sendEligible?: boolean;
  disabledReason?: string;
};

export function filterEmailTemplates(
  templates: EmailTemplateRow[],
  query: { search?: string; category?: string; audience?: string },
) {
  const search = (query.search || "").trim().toLowerCase();
  const category = (query.category || "").trim();
  const audience = (query.audience || "").trim();
  return templates.filter((row) => {
    if (category && row.category !== category) return false;
    if (audience && row.audience !== audience) return false;
    if (!search) return true;
    return (
      row.id.toLowerCase().includes(search) ||
      row.displayName.toLowerCase().includes(search) ||
      (row.description || "").toLowerCase().includes(search)
    );
  });
}
