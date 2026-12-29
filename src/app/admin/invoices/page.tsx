import Link from "next/link";
import { inr } from "@/lib/pricing";
import { adminInvoices } from "@/server/data";

export default async function AdminInvoicesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; emailStatus?: string }>;
}) {
  const { q, emailStatus } = await searchParams;
  const invoices = await adminInvoices({ q, emailStatus });
  const failed = invoices.filter((row) => row.emailStatus === "FAILED").length;

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">BILLING</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Invoices</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Search by invoice number, order number, or customer email. {failed} failed{" "}
          {failed === 1 ? "email" : "emails"} in this list.
        </p>
      </div>

      <form className="flex flex-wrap gap-3" method="get">
        <input
          className="field min-w-[240px] flex-1"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Invoice, order, or email"
        />
        <select className="field" name="emailStatus" defaultValue={emailStatus ?? ""}>
          <option value="">All email statuses</option>
          <option value="SENT">Sent</option>
          <option value="SIMULATED">Preview</option>
          <option value="PENDING">Pending</option>
          <option value="FAILED">Failed</option>
        </select>
        <button className="btn" type="submit">
          Search
        </button>
      </form>

      <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
        <table className="w-full min-w-[860px] text-left">
          <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
            <tr>
              <th className="px-4 py-3.5 font-medium">Invoice</th>
              <th className="px-4 py-3.5 font-medium">Order</th>
              <th className="px-4 py-3.5 font-medium">Customer</th>
              <th className="px-4 py-3.5 font-medium">Payment</th>
              <th className="px-4 py-3.5 font-medium">Email</th>
              <th className="px-4 py-3.5 font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {invoices.map((invoice) => (
              <tr key={invoice.id} className="border-t border-outline-variant">
                <td className="px-4 py-3.5">
                  <Link
                    href={`/admin/invoices/${invoice.id}`}
                    className="font-title text-title-md text-primary underline underline-offset-4"
                  >
                    {invoice.invoiceNumber}
                  </Link>
                </td>
                <td className="px-4 py-3.5 font-body text-body-md">{invoice.orderNumber}</td>
                <td className="px-4 py-3.5 font-body text-body-md">{invoice.customerEmail}</td>
                <td className="px-4 py-3.5 font-label text-label-sm text-on-surface-variant">
                  {invoice.paymentMethod} · {invoice.paymentStatus}
                </td>
                <td className="px-4 py-3.5 font-label text-label-sm">
                  <span className={invoice.emailStatus === "FAILED" ? "text-error" : "text-on-surface-variant"}>
                    {invoice.emailStatus === "SIMULATED" ? "Preview" : invoice.emailStatus}
                  </span>
                </td>
                <td className="px-4 py-3.5 font-mono text-mono-md tabular-nums">{inr(invoice.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {invoices.length === 0 ? (
          <p className="p-4 font-body text-body-md text-on-surface-variant">No invoices found.</p>
        ) : null}
      </div>
    </div>
  );
}
