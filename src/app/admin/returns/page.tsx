import { inr } from "@/lib/pricing";
import { listReturns } from "@/server/data";
import { ReturnStatusForm } from "@/components/admin/return-status";

export default async function AdminReturnsPage() {
  const returns = await listReturns();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">AFTERCARE</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Returns</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Marking a return refunded issues the refund and restores stock.
        </p>
      </div>
      {returns.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No return requests yet.
        </p>
      ) : null}
      <div className="space-y-3">
        {returns.map((row) => (
          <article
            key={row.id}
            className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4 lg:flex-row lg:items-start lg:justify-between"
          >
            <div>
              <p className="font-title text-title-md text-on-surface">{row.order.orderNumber}</p>
              <p className="mt-1 font-body text-body-md text-on-surface-variant">
                {row.user?.name ?? row.order.email} · {inr(row.order.total)} · {row.status}
              </p>
              <p className="mt-2 font-body text-body-md text-on-surface">{row.reason}</p>
              <p className="mt-1 font-label text-label-sm text-on-surface-variant">
                {row.createdAt.toLocaleString("en-IN")}
              </p>
            </div>
            <ReturnStatusForm id={row.id} status={row.status} adminNote={row.adminNote} />
          </article>
        ))}
      </div>
    </div>
  );
}
