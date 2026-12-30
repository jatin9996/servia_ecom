import Link from "next/link";
import { notFound } from "next/navigation";
import { notificationDetail } from "@/server/data";
import { NotificationActions } from "@/components/admin/notification-actions";

export default async function AdminNotificationDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const note = await notificationDetail(id);
  if (!note) notFound();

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
          {note.template} · {note.status === "SENT" ? "SMTP accepted" : note.status}
        </p>
      </div>
      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg">
        <dl className="grid gap-2 font-body text-body-md text-on-surface-variant sm:grid-cols-2">
          <div>Notification ID: {note.id}</div>
          <div>Recipient: {note.to}</div>
          <div>Order: {note.order?.orderNumber ?? "—"}</div>
          <div>Invoice: {note.invoice?.invoiceNumber ?? "—"}</div>
          <div>Created: {new Date(note.createdAt).toLocaleString("en-IN")}</div>
          <div>Last attempt: {note.lastAttemptAt ? new Date(note.lastAttemptAt).toLocaleString("en-IN") : "—"}</div>
          <div>Attempts: {note.attemptCount ?? 0}</div>
          <div>Next retry: {note.nextRetryAt ? new Date(note.nextRetryAt).toLocaleString("en-IN") : "—"}</div>
          <div className="sm:col-span-2">Safe error: {note.lastErrorSafe || "None"}</div>
          <div className="sm:col-span-2">SMTP message ID: {note.smtpMessageId || "—"}</div>
        </dl>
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
      ) : null}
      <NotificationActions mode="detail" notificationId={note.id} template={note.template} />
    </div>
  );
}
