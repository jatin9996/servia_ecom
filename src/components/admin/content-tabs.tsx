import Link from "next/link";

export function ContentTabs({
  active,
}: {
  active: "pages" | "banners" | "homepage";
}) {
  const tabs = [
    { id: "pages", href: "/admin/content", label: "Website Pages" },
    { id: "banners", href: "/admin/content/banners", label: "Homepage Banners" },
    { id: "homepage", href: "/admin/content/homepage", label: "Homepage Content" },
  ] as const;

  return (
    <div className="mt-4 flex flex-wrap gap-2 border-b border-outline-variant pb-3">
      {tabs.map((tab) => (
        <Link
          key={tab.id}
          href={tab.href}
          className={`rounded-full px-4 py-1.5 font-label text-label-sm transition-colors ${
            active === tab.id
              ? "bg-primary text-primary-on"
              : "border border-outline-variant bg-surface-lowest text-on-surface-variant hover:text-on-surface"
          }`}
        >
          {tab.label}
        </Link>
      ))}
    </div>
  );
}
