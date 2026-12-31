import Link from "next/link";
import { notFound } from "next/navigation";
import { inr } from "@/lib/pricing";
import { adminInvoice } from "@/server/data";
import { InvoiceActions } from "@/components/admin/invoice-actions";

export default async function AdminInvoicePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const invoice = await adminInvoice(id);
  if (!invoice) notFound();

  return (
    <div className="flex max-w-3xl flex-col gap-gutter-lg">
      <div>
        <Link href="/admin/invoices" className="font-label text-label-sm text-primary hover:underline">
          Back to invoices
        </Link>
        <h1 className="mt-2 font-headline text-headline-md text-on-surface">
          {invoice.invoiceNumber}
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {invoice.orderNumber} · {invoice.email}
        </p>
      </div>

      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <dl className="grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
          <div>Invoice date: {new Date(invoice.invoiceDate ?? invoice.issuedAt).toLocaleString("en-IN")}</div>
          <div>Payment: {invoice.paymentMethod} · {invoice.paymentStatus}</div>
          <div>Email status: {invoice.emailStatus === "SIMULATED" ? "Simulated" : invoice.emailStatus ?? "—"}</div>
          <div>Invoice email attempts: {invoice.emailAttempts ?? 0}</div>
          <div className="sm:col-span-2">
            Attempt note: simulated invoice delivery does not create transport attempts. Invoice email attempts count live send or failure handling only.
          </div>
          <div className="sm:col-span-2">Last email error: {invoice.emailLastError || "None"}</div>
          <div>PDF: Use Download Invoice to open the stored PDF if it exists.</div>
          <div>Storage provider: {invoice.pdfStorageProvider ?? "legacy local"}</div>
          <div>PDF available: {invoice.pdfAvailable ? "Yes" : "No"}</div>
          <div>Upload status: {invoice.pdfStorageStatus ?? "—"}</div>
          <div>Last upload: {invoice.pdfUploadedAt ? new Date(invoice.pdfUploadedAt).toLocaleString("en-IN") : "—"}</div>
          <div className="sm:col-span-2">Upload failure: {invoice.pdfStorageError || "None"}</div>
          <div>Email retry eligible: {invoice.emailRetryEligible ? "Yes" : "No"}</div>
          <div>Total: {inr(invoice.total)}</div>
        </dl>
        <div className="mt-4">
          <InvoiceActions invoiceId={id} />
        </div>
      </div>
    </div>
  );
}
