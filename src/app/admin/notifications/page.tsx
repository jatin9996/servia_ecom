import Link from "next/link";
import { notificationDashboard, listNotifications } from "@/server/data";
import { NotificationActions } from "@/components/admin/notification-actions";

export default async function AdminNotificationsPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    email?: string;
    orderNumber?: string;
    invoiceNumber?: string;
    template?: string;
    status?: string;
    channel?: string;
    from?: string;
    to?: string;
    page?: string;
    sort?: string;
    order?: string;
  }>;
}) {
  const params = await searchParams;
  const [dashboard, list] = await Promise.all([
    notificationDashboard(),
    listNotifications(params),
  ]);

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">ACTIVITY LOG</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Notifications</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Email is the active customer channel. SMS and WhatsApp remain disabled for this release.
        </p>
      </div>

      {dashboard.error || list.error ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          {dashboard.error || list.error}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Total", dashboard.total],
          ["Pending", dashboard.pending],
          ["SMTP accepted", dashboard.smtpAccepted],
          ["Failed", dashboard.failed],
          ["Scheduled retries", dashboard.scheduledRetries],
          ["Simulated", dashboard.simulated],
          ["Review required", dashboard.reviewRequired],
        ].map(([label, value]) => (
          <div key={String(label)} className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
            <p className="font-mono text-mono-sm text-on-surface-variant">{label}</p>
            <p className="mt-1 font-headline text-headline-md text-on-surface">{value ?? 0}</p>
          </div>
        ))}
      </div>

      {dashboard.recentFailures?.length ? (
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4">
          <p className="font-title text-title-md text-on-surface">Recent failures</p>
          <ul className="mt-2 space-y-1 font-body text-body-md text-on-surface-variant">
            {dashboard.recentFailures.map((row) => (
              <li key={row.id}>
                {row.template} · {row.status}
                {row.lastErrorSafe ? ` · ${row.lastErrorSafe}` : ""}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <form className="grid gap-3 md:grid-cols-3" method="get">
        <input className="field" name="q" defaultValue={params.q ?? ""} placeholder="Search subject, template, or recipient" />
        <input className="field" name="email" defaultValue={params.email ?? ""} placeholder="Customer email" />
        <input className="field" name="orderNumber" defaultValue={params.orderNumber ?? ""} placeholder="Order number" />
        <input className="field" name="invoiceNumber" defaultValue={params.invoiceNumber ?? ""} placeholder="Invoice number" />
        <input className="field" name="template" defaultValue={params.template ?? ""} placeholder="Notification type" />
        <select className="field" name="status" defaultValue={params.status ?? ""}>
          <option value="">All statuses</option>
          <option value="PENDING">Pending</option>
          <option value="SENT">SMTP accepted</option>
          <option value="FAILED">Failed</option>
          <option value="RETRY_PENDING">Retry pending</option>
          <option value="REVIEW_REQUIRED">Review required</option>
          <option value="SIMULATED">Simulated</option>
        </select>
        <select className="field" name="channel" defaultValue={params.channel ?? ""}>
          <option value="">All channels</option>
          <option value="EMAIL">Email</option>
          <option value="OTP">OTP</option>
          <option value="SMS">SMS</option>
          <option value="WHATSAPP">WhatsApp</option>
        </select>
        <input className="field" type="date" name="from" defaultValue={params.from ?? ""} />
        <input className="field" type="date" name="to" defaultValue={params.to ?? ""} />
        <select className="field" name="sort" defaultValue={params.sort ?? "createdAt"}>
          <option value="createdAt">Created</option>
          <option value="status">Status</option>
          <option value="template">Template</option>
          <option value="attemptCount">Attempts</option>
        </select>
        <button className="btn" type="submit">
          Filter
        </button>
      </form>

      {list.notifications.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No messages match these filters.
        </p>
      ) : (
        <div className="overflow-auto rounded-xl border border-outline-variant bg-surface-lowest">
          <table className="w-full min-w-[860px] text-left">
            <thead className="border-b border-outline-variant bg-surface-low font-mono text-mono-sm uppercase text-on-surface-variant">
              <tr>
                <th className="px-4 py-3.5 font-medium">Template</th>
                <th className="px-4 py-3.5 font-medium">Recipient</th>
                <th className="px-4 py-3.5 font-medium">Status</th>
                <th className="px-4 py-3.5 font-medium">Failure reason</th>
                <th className="px-4 py-3.5 font-medium">Created</th>
              </tr>
            </thead>
            <tbody>
              {list.notifications.map((note) => (
                <tr key={note.id} className="border-t border-outline-variant">
                  <td className="px-4 py-3.5">
                    <Link href={`/admin/notifications/${note.id}`} className="font-title text-title-md text-primary underline">
                      {note.subject ?? note.template}
                    </Link>
                    <p className="font-mono text-mono-sm text-on-surface-variant">{note.template}</p>
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-md">{note.to}</td>
                  <td className="px-4 py-3.5 font-label text-label-sm">
                    {note.status === "SENT" ? "SMTP accepted" : note.status}
                  </td>
                  <td className="px-4 py-3.5 font-body text-body-md text-on-surface-variant">
                    {note.lastErrorSafe || "—"}
                  </td>
                  <td className="px-4 py-3.5 font-label text-label-sm text-on-surface-variant">
                    {note.createdAt.toLocaleString("en-IN")}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {Number(list.meta?.totalPages ?? 1) > 1 ? (
        <div className="flex flex-wrap items-center gap-3 font-body text-body-md">
          {Number(params.page ?? "1") > 1 ? (
            <Link
              className="text-primary underline"
              href={`/admin/notifications?${new URLSearchParams({ ...params, page: String(Number(params.page ?? "1") - 1) } as Record<string, string>).toString()}`}
            >
              Previous
            </Link>
          ) : null}
          <span>
            Page {params.page ?? "1"} of {String(list.meta?.totalPages ?? 1)}
          </span>
          {Number(params.page ?? "1") < Number(list.meta?.totalPages ?? 1) ? (
            <Link
              className="text-primary underline"
              href={`/admin/notifications?${new URLSearchParams({ ...params, page: String(Number(params.page ?? "1") + 1) } as Record<string, string>).toString()}`}
            >
              Next
            </Link>
          ) : null}
        </div>
      ) : null}

      <NotificationActions mode="process" />
    </div>
  );
}
