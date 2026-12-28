import Link from "next/link";
import { AdminMediaLibraryClient } from "@/components/admin/admin-media-library-client";
import { nestFetch } from "@/lib/nest";

export default async function AdminProductMediaPage() {
  const result = await nestFetch<{
    storageProvider: string;
    publicBase: string;
    assets: Array<{
      id: string;
      filename: string;
      originalName: string;
      url: string;
      format: string;
      bytes: number;
      width: number | null;
      height: number | null;
      sha256: string;
      category: "standalone" | "gallery" | "combo" | "unassigned";
      productLabel: string | null;
      notes: string | null;
      createdAt: string;
    }>;
    duplicatesSkipped: Array<{
      originalName: string;
      duplicateOfFilename: string;
      sha256: string;
      reason: string;
      recordedAt: string;
    }>;
    summary: {
      total: number;
      standalone: number;
      gallery: number;
      combo: number;
      unassigned: number;
      duplicatesSkipped: number;
    };
  }>("/admin/media/products", { auth: true });

  if (!result.ok) {
    return (
      <div className="flex flex-col gap-gutter-lg">
        <div>
          <span className="font-mono text-mono-sm text-secondary">MEDIA LIBRARY</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Product image assets
          </h1>
          <p className="mt-4 rounded-2xl border border-error/30 bg-error-container px-4 py-3 font-body text-body-md text-on-error-container">
            Could not load the media library. {result.error}
          </p>
        </div>
        <Link
          href="/admin/products"
          className="w-fit rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
        >
          Back to products
        </Link>
      </div>
    );
  }

  const initial = result.data;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <span className="font-mono text-mono-sm text-secondary">MEDIA LIBRARY</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Product image assets
          </h1>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            Manage verified Seravia product and combination photographs stored outside the
            database. Uploading an asset here never creates or modifies product records.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/products"
            className="rounded-full border border-outline-variant px-4 py-2 font-label text-label-sm text-on-surface hover:border-primary"
          >
            Back to products
          </Link>
        </div>
      </div>
      <AdminMediaLibraryClient initial={initial} />
    </div>
  );
}
