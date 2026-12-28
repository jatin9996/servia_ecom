import Link from "next/link";
import { MeasurementImportClient } from "@/components/admin/measurement-import-client";

export default function AdminMeasurementImportPage() {
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">
            WAREHOUSE WORKFLOW
          </span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Bulk measurement import
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Download the warehouse template, upload actual measured values (CSV or XLSX),
            preview validation results, and confirm import. Imported measurements are always
            marked <strong>NEEDS_REVIEW</strong> and require explicit administrator
            verification before live shipping is enabled.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products/shipping"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Product shipping data
          </Link>
          <Link
            href="/admin/products/shipping/import-history"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Import history
          </Link>
          <Link
            href="/admin/shipping/readiness"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-primary hover:border-primary"
          >
            Shipping readiness
          </Link>
        </div>
      </div>

      <MeasurementImportClient />
    </div>
  );
}
