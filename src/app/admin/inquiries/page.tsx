import { store } from "@/lib/store";

export default async function InquiriesPage() {
  const inquiries = [...store.inquiries].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return (
    <div>
      <p className="eyebrow">Desk</p>
      <h1 className="mt-1.5 font-serif text-4xl text-ink">Inbox</h1>
      <div className="mt-6 space-y-4">
        {inquiries.map((inquiry) => (
          <article key={inquiry.id} className="rounded-xl border border-line bg-paper p-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-clay">
                {inquiry.topic}
              </span>
              <span className="text-xs text-stone">
                {inquiry.createdAt.toLocaleString("en-IN")}
              </span>
            </div>
            <h2 className="mt-2.5 font-serif text-2xl text-ink">{inquiry.name}</h2>
            <p className="text-sm text-stone">
              {inquiry.email}
              {inquiry.phone ? ` · ${inquiry.phone}` : ""}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink/85">{inquiry.message}</p>
          </article>
        ))}
      </div>
    </div>
  );
}
