import Link from "next/link";
import { MeasurementImportHistoryClient } from "@/components/admin/measurement-import-history-client";
import { measurementImportHistory } from "@/server/data";

export default async function AdminMeasurementImportHistoryPage() {
  const { batches } = await measurementImportHistory(1, 50);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">AUDIT HISTORY</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Measurement import history
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Batch-level and row-level audit trail for warehouse measurement imports.
            Historical audit records are preserved permanently.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/products/shipping/import" className="btn">
            New import
          </Link>
          <Link
            href="/admin/products/shipping"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Product shipping data
          </Link>
          <Link
            href="/admin/shipping/readiness"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Shipping readiness
          </Link>
        </div>
      </div>

      <MeasurementImportHistoryClient batches={batches} />
    </div>
  );
}
