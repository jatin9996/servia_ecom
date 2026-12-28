import type { CmsPagePublic } from "@/lib/types";

export function CmsPageBody({ page }: { page: CmsPagePublic }) {
  const paragraphs = page.body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <>
      {paragraphs.map((p, idx) => (
        <p key={idx} className="whitespace-pre-line">
          {p}
        </p>
      ))}
      {page.faqItems?.length > 0 ? (
        <div className="mt-6 space-y-4">
          {page.faqItems.map((item, idx) => (
            <div key={idx}>
              <h3 className="font-label text-label-lg text-on-surface">{item.question}</h3>
              <p className="mt-1 whitespace-pre-line">{item.answer}</p>
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}
