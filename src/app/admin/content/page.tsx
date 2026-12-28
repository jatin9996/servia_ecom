import Link from "next/link";
import { nestFetch } from "@/lib/nest";
import type { CmsPageSummary } from "@/lib/types";
import { ContentTabs } from "@/components/admin/content-tabs";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const res = await nestFetch<CmsPageSummary[]>("/admin/pages", { auth: true });
  const pages = res.ok && Array.isArray(res.data) ? res.data : [];

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">WEBSITE</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        Website Content
      </h1>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        Manage policy pages, homepage hero banners, promotional artwork, gallery, and featured picks.
      </p>
      <ContentTabs active="pages" />

      {!res.ok ? (
        <div className="mt-4 rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
          {res.error}
        </div>
      ) : null}

      <div className="mt-6 overflow-x-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full text-left text-body-sm">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3">Page</th>
              <th className="px-4 py-3">Public URL</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Last updated</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-outline-variant">
            {pages.map((p) => (
              <tr key={p.slug}>
                <td className="px-4 py-3 font-medium text-on-surface">{p.label}</td>
                <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-variant">
                  {p.url}
                </td>
                <td className="px-4 py-3">
                  <div className="flex flex-wrap gap-1.5">
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-mono-sm ${
                        p.published
                          ? "bg-primary/10 text-primary"
                          : "bg-surface-low text-on-surface-variant"
                      }`}
                    >
                      {p.published ? "Published" : "Built-in fallback"}
                    </span>
                    {p.hasDraft ? (
                      <span className="rounded bg-amber-100 px-2 py-0.5 font-mono text-mono-sm text-amber-800">
                        Draft pending
                      </span>
                    ) : null}
                  </div>
                </td>
                <td className="px-4 py-3 font-mono text-mono-sm text-on-surface-variant">
                  {p.updatedAt ? new Date(p.updatedAt).toLocaleDateString("en-IN") : "—"}
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex gap-3">
                    <Link href={`/admin/content/${p.slug}`} className="text-primary underline">
                      Edit
                    </Link>
                    <Link
                      href={`/admin/content/${p.slug}/preview`}
                      className="text-on-surface-variant underline"
                    >
                      Preview
                    </Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
