import { store } from "@/lib/store";

export default async function InquiriesPage() {
  const inquiries = [...store.inquiries].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">DESK</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Inbox</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          {inquiries.length} care desk and restock inquiries
        </p>
      </div>
      <div className="space-y-4">
        {inquiries.map((inquiry) => (
          <article
            key={inquiry.id}
            className="rounded-xl border border-outline-variant bg-surface-lowest p-gutter-lg"
          >
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-surface-low px-2.5 py-0.5 font-mono text-mono-sm text-secondary">
                {inquiry.topic}
              </span>
              <span className="font-label text-label-sm text-on-surface-variant">
                {inquiry.createdAt.toLocaleString("en-IN")}
              </span>
            </div>
            <h2 className="mt-2.5 font-title text-title-lg text-on-surface">{inquiry.name}</h2>
            <p className="font-body text-body-md text-on-surface-variant">
              {inquiry.email}
              {inquiry.phone ? ` · ${inquiry.phone}` : ""}
            </p>
            <p className="mt-3 font-body text-body-md leading-relaxed text-on-surface/85">
              {inquiry.message}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}
