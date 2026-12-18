import Link from "next/link";

const tabs = [
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/faq", label: "FAQ" },
] as const;

export function PolicyLayout({
  active,
  title,
  children,
}: {
  active: "shipping" | "returns" | "privacy" | "terms" | "faq";
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="page max-w-3xl py-gutter-xl">
      <span className="font-mono text-mono-sm text-secondary">POLICIES &amp; CARE</span>
      <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
        {title}
      </h1>

      <div
        role="tablist"
        aria-label="Policy sections"
        className="mt-6 flex flex-wrap gap-gutter-sm"
      >
        {tabs.map((tab) => {
          const isActive = tab.href === `/${active}`;
          return (
            <Link
              key={tab.href}
              href={tab.href}
              role="tab"
              aria-selected={isActive}
              className={`rounded-full border px-gutter-md py-2 font-label text-label-lg transition-colors duration-state-change ${
                isActive
                  ? "border-primary bg-primary text-primary-on"
                  : "border-outline-variant bg-surface-lowest text-on-surface hover:border-primary"
              }`}
            >
              {tab.label}
            </Link>
          );
        })}
      </div>

      <div className="mt-8 space-y-4 rounded-xl border border-outline-variant bg-surface-lowest p-gutter-xl font-body text-body-md leading-relaxed text-on-surface/85">
        {children}
      </div>

      <p className="mt-6 font-label text-label-sm text-on-surface-variant">
        Need help with an order?{" "}
        <Link href="/contact" className="text-primary underline underline-offset-4">
          Contact the clinical care desk →
        </Link>
      </p>
    </article>
  );
}
