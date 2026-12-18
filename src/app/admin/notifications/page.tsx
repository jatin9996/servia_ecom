import { listNotifications } from "@/server/data";

export default async function AdminNotificationsPage() {
  const notifications = await listNotifications();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">SIMULATED</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Notifications</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Email, SMS, WhatsApp, and OTP messages recorded by the Nest simulator. Login codes appear
          here.
        </p>
      </div>
      {notifications.length === 0 ? (
        <p className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg font-body text-body-md text-on-surface-variant">
          No messages yet.
        </p>
      ) : null}
      <div className="space-y-3">
        {notifications.map((note) => (
          <article
            key={note.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                {note.channel}
              </span>
              <span className="font-mono text-mono-sm text-on-surface-variant">{note.template}</span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {note.createdAt.toLocaleString("en-IN")}
              </span>
            </div>
            <p className="mt-2 font-title text-title-md text-on-surface">
              {note.subject ?? note.template}
            </p>
            <p className="font-label text-label-sm text-on-surface-variant">To {note.to}</p>
            <p className="mt-2 font-body text-body-md text-on-surface">{note.body}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
