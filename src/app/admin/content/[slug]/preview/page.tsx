import Link from "next/link";
import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import type { CmsPageAdmin } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminPreviewContentPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const res = await nestFetch<CmsPageAdmin>(
    `/admin/pages/${encodeURIComponent(slug)}`,
    { auth: true },
  );
  if (!res.ok || !res.data) notFound();

  const page = res.data;
  const title = page.draftTitle ?? page.title;
  const body = page.draftBody ?? page.body;
  const faq = page.draftFaqItems ?? page.faqItems ?? [];
  const paragraphs = body
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded border border-amber-300 bg-amber-50 px-4 py-3 text-body-sm text-amber-900">
        <span>
          <strong>Admin Draft Preview</strong> —{" "}
          {page.hasDraft
            ? "Showing unpublished draft changes (live site unaffected)."
            : page.published
              ? "Showing published content."
              : "Not yet published."}
        </span>
        <Link href={`/admin/content/${page.slug}`} className="underline">
          ← Back to editor
        </Link>
      </div>

      <article className="rounded-xl border border-outline-variant bg-surface-lowest p-8">
        <span className="font-mono text-mono-sm text-secondary">{page.url}</span>
        <h1 className="mt-2 font-headline text-headline-lg text-on-surface">{title}</h1>
        <div className="mt-6 space-y-4 font-body text-body-md leading-relaxed text-on-surface/85">
          {paragraphs.map((p, idx) => (
            <p key={idx} className="whitespace-pre-line">
              {p}
            </p>
          ))}
        </div>
        {faq.length > 0 && (
          <div className="mt-6 space-y-4 border-t border-outline-variant pt-6">
            {faq.map((item, idx) => (
              <div key={idx}>
                <h2 className="font-title text-title-md text-on-surface">{item.question}</h2>
                <p className="mt-1 font-body text-body-md text-on-surface-variant">{item.answer}</p>
              </div>
            ))}
          </div>
        )}
      </article>
    </div>
  );
}
