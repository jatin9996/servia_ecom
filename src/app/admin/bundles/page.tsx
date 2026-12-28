import Link from "next/link";
import { nestFetch } from "@/lib/nest";
import { mediaUrl } from "@/lib/media";
import { inr } from "@/lib/pricing";
import type { Bundle } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function AdminBundlesPage() {
  const res = await nestFetch<Bundle[]>("/admin/bundles", { auth: true });
  const bundles = res.ok && Array.isArray(res.data) ? res.data : [];

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
          <h1 className="mt-2 font-headline text-headline-md text-on-surface">
            Combo bundles
          </h1>
          <p className="mt-1 text-body-sm text-on-surface-variant">
            Virtual inventory calculated live from component product and variant stock.
          </p>
        </div>
        <Link href="/admin/bundles/new" className="btn-primary">
          + New bundle
        </Link>
      </div>

      {!res.ok && (
        <div className="mt-4 rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
          {res.error || "Could not load bundles."}
        </div>
      )}

      {bundles.length === 0 ? (
        <div className="mt-6 rounded-md border border-dashed border-outline-variant bg-surface-lowest p-8 text-center">
          <p className="font-title text-title-md text-on-surface">No bundles yet</p>
          <p className="mt-2 text-body-sm text-on-surface-variant">
            Create draft combos (e.g. SERAGLO + SERASOFT, SERAGLO + SERASHIELD SPF 80+,
            SERAGLO + SERASHIELD SPF 55.2+, SERASOFT + SERASHIELD SPF 80+) once pricing is confirmed.
          </p>
          <Link href="/admin/bundles/new" className="btn-line mt-4 inline-flex">
            Create first bundle
          </Link>
        </div>
      ) : (
        <div className="mt-6 overflow-x-auto rounded-md border border-outline-variant bg-surface-lowest">
          <table className="w-full text-left text-body-sm">
            <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3">Bundle</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Components</th>
                <th className="px-4 py-3">Combined MRP</th>
                <th className="px-4 py-3">Selling Price</th>
                <th className="px-4 py-3">Virtual Stock</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline-variant">
              {bundles.map((b) => (
                <tr key={b.id}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      {b.imageUrl ? (
                        <img
                          src={mediaUrl(b.imageUrl)}
                          alt={b.name}
                          className="h-10 w-10 rounded border border-outline-variant bg-surface-low object-contain p-0.5"
                        />
                      ) : (
                        <div className="flex h-10 w-10 items-center justify-center rounded border border-outline-variant bg-surface-low font-mono text-[10px] text-on-surface-variant">
                          IMG
                        </div>
                      )}
                      <div>
                        <div className="font-medium text-on-surface">{b.name}</div>
                        <div className="font-mono text-mono-sm text-on-surface-variant">
                          {b.slug} {b.sku ? `· ${b.sku}` : ""}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex rounded px-2 py-0.5 font-mono text-mono-sm ${
                        b.archivedAt
                          ? "bg-surface-low text-on-surface-variant"
                          : b.active
                            ? "bg-primary/10 text-primary"
                            : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {b.archivedAt ? "Archived" : b.active ? "Published" : "Draft"}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">
                    {b.components.length} item{b.components.length === 1 ? "" : "s"}
                  </td>
                  <td className="px-4 py-3">{inr(b.combinedMrp)}</td>
                  <td className="px-4 py-3">
                    {b.sellingPrice ? (
                      <>
                        {inr(b.sellingPrice)}{" "}
                        {b.discountPercent > 0 && (
                          <span className="font-mono text-mono-sm text-primary">
                            (-{b.discountPercent}%)
                          </span>
                        )}
                      </>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 font-mono text-mono-sm">
                    {b.availableQty}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-3">
                      <Link href={`/admin/bundles/${b.id}`} className="text-primary underline">
                        Edit
                      </Link>
                      <Link
                        href={`/admin/bundles/${b.id}/preview`}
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
      )}
    </div>
  );
}
