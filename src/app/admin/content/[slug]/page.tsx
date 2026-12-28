import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import type { CmsPageAdmin } from "@/lib/types";
import { CmsPageEditor } from "@/components/admin/cms-page-editor";

export const dynamic = "force-dynamic";

export default async function AdminEditContentPage({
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

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">WEBSITE CONTENT</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        {res.data.label}
      </h1>
      <div className="mt-6">
        <CmsPageEditor page={res.data} />
      </div>
    </div>
  );
}
