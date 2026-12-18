import { nestFetch, jsonError } from "@/lib/nest";
import type { InvoiceDocument } from "@/server/data";

function esc(value: unknown) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function inr(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function invoiceHtml(invoice: InvoiceDocument) {
  const bill = invoice.billTo;
  const rows = invoice.items
    .map(
      (item) => `<tr>
        <td>${esc(item.name)}</td>
        <td>${esc(item.hsn)}</td>
        <td class="right">${item.qty}</td>
        <td class="right">${esc(inr(item.lineTotal))}</td>
      </tr>`,
    )
    .join("");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${esc(invoice.invoiceNumber)}</title>
  <style>
    body { font-family: Georgia, serif; color: #1b2430; max-width: 720px; margin: 40px auto; padding: 0 20px; }
    h1 { font-size: 28px; margin: 8px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 24px; }
    th, td { text-align: left; padding: 8px 0; border-bottom: 1px solid #d5dbe3; }
    .right { text-align: right; }
    .muted { color: #5c6b7a; }
    button { margin-top: 24px; }
    @media print { button { display: none; } }
  </style>
</head>
<body>
  <p class="muted">SERAVIA · TAX INVOICE</p>
  <h1>${esc(invoice.invoiceNumber)}</h1>
  <p>Order ${esc(invoice.orderNumber)} · ${esc(invoice.email)}</p>
  ${
    bill
      ? `<p>${esc(bill.fullName)}<br />${esc(bill.line1)}${bill.line2 ? `, ${esc(bill.line2)}` : ""}<br />${esc(bill.city)}, ${esc(bill.state)} ${esc(bill.pincode)}<br />${esc(bill.phone)}</p>`
      : ""
  }
  <table>
    <thead><tr><th>Item</th><th>HSN</th><th class="right">Qty</th><th class="right">Amount</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
  <p>Subtotal ${esc(inr(invoice.subtotal))} · Discount ${esc(inr(invoice.discount))} · Shipping ${esc(inr(invoice.shipping))}</p>
  <p>GST ${esc(inr(invoice.gstAmount))} · HSN ${esc(invoice.hsn)}</p>
  <p><strong>Total ${esc(inr(invoice.total))}</strong></p>
  <button type="button" onclick="print()">Print / save PDF</button>
</body>
</html>`;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ orderNumber: string }> },
) {
  const { orderNumber } = await context.params;
  const url = new URL(request.url);
  const email = url.searchParams.get("email");
  const qs = email ? `?email=${encodeURIComponent(email)}` : "";
  const result = await nestFetch<InvoiceDocument>(
    `/orders/${encodeURIComponent(orderNumber)}/invoice${qs}`,
    { optionalAuth: true },
  );
  if (!result.ok) return jsonError(result.error, result.status);
  if (url.searchParams.get("format") === "html") {
    return new Response(invoiceHtml(result.data), {
      headers: { "Content-Type": "text/html; charset=utf-8" },
    });
  }
  return Response.json(result.data);
}
