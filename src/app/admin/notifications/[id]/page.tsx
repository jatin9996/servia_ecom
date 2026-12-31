import Link from "next/link";
import { notFound } from "next/navigation";
import { notificationDetail } from "@/server/data";
import { NotificationActions } from "@/components/admin/notification-actions";
import { formatIstDateTime } from "@/lib/format-datetime";

export default async function AdminNotificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await notificationDetail(id);
  if (!note) notFound();
  const simulated = note.status === "SIMULATED";

  return (
    <div className="flex max-w-3xl flex-col gap-gutter-lg">
      <div>
        <Link href="/admin/notifications" className="font-label text-label-sm text-primary hover:underline">
          Back to notifications
        </Link>
        <h1 className="mt-2 font-headline text-headline-md text-on-surface">
          {note.subject ?? note.template}
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {note.template} · {note.status === "SENT" || note.status === "SMTP_ACCEPTED" ? "Provider accepted" : note.status}
        </p>
      </div>
      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <dl className="grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
          <div>Notification ID: {note.id}</div>
          <div>Recipient: {note.to}</div>
          <div>
            Order:{" "}
            {note.order?.orderNumber ? note.order.orderNumber : "—"}
          </div>
          <div>
            Invoice:{" "}
            {note.invoice?.id ? (
              <Link className="text-primary underline" href={`/admin/invoices/${note.invoice.id}`}>
                {note.invoice.invoiceNumber}
              </Link>
            ) : (
              "—"
            )}
          </div>
          <div>Created: {formatIstDateTime(note.createdAt)}</div>
          <div>Last attempt: {formatIstDateTime(note.lastAttemptAt)}</div>
          <div>Recorded attempts: {note.attemptCount ?? 0}</div>
          <div>Transport attempts: {simulated ? 0 : note.transportAttemptCount ?? note.attemptCount ?? 0}</div>
          <div>Next retry: {formatIstDateTime(note.nextRetryAt)}</div>
          <div>Delivery mode: {simulated ? "Simulated" : note.deliveryMode || "Live transport"}</div>
          <div className="sm:col-span-2">Safe error: {note.lastErrorSafe || "None"}</div>
          <div className="sm:col-span-2">Provider message ID: {note.smtpMessageId || "—"}</div>
          {note.template === "invoice_issued" ? (
            <div className="sm:col-span-2">
              PDF attachment: {note.invoice?.pdfAttached || note.providerResponse?.pdfAttached ? "Recorded" : "Not recorded"}
            </div>
          ) : null}
        </dl>
        {simulated ? (
          <p className="mt-4 font-body text-body-md text-on-surface-variant">
            This row was simulated. No transport attempt was made.
          </p>
        ) : null}
        <p className="mt-4 font-body text-body-md text-on-surface">{note.body}</p>
      </div>
      {note.attempts?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-title text-title-md">Attempt history</p>
          <ul className="mt-2 space-y-1 font-body text-body-md text-on-surface-variant">
            {note.attempts.map((attempt) => (
              <li key={attempt.id}>
                #{attempt.attemptNumber} · {attempt.status}
                {attempt.errorSafe ? ` · ${attempt.errorSafe}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="font-body text-body-md text-on-surface-variant">
          {simulated ? "No transport attempts. Simulation does not create SMTP or Gmail API attempts." : "No attempt history recorded."}
        </p>
      )}
      <NotificationActions
        mode="detail"
        notificationId={note.id}
        template={note.template}
        canPreview={note.canPreview}
        canRetry={note.canRetry}
        canResend={note.canResend}
        retryDisabledReason={note.retryDisabledReason}
        resendDisabledReason={note.resendDisabledReason}
        previewDisabledReason={note.previewDisabledReason}
      />
    </div>
  );
}
