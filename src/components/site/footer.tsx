import Link from "next/link";

const links = [
  { href: "/shop", label: "Formulations" },
  { href: "/routine", label: "Routine Builder" },
  { href: "/#doctors", label: "Clinical Advisory" },
  { href: "/contact", label: "Contact" },
  { href: "/shipping", label: "Shipping" },
  { href: "/returns", label: "Returns" },
  { href: "/privacy", label: "Privacy" },
  { href: "/terms", label: "Terms" },
  { href: "/faq", label: "FAQ" },
] as const;

export function Footer() {
  return (
    <footer className="mt-section-md border-t border-outline-variant bg-surface-low">
      <div className="page flex flex-col items-start justify-between gap-gutter-lg py-gutter-xl md:flex-row md:items-center">
        <div className="flex flex-col gap-gutter-xs">
          <span className="font-title text-title-md text-primary">SERAVIA</span>
          <p className="font-label text-label-sm text-on-surface-variant">
            Physician-developed clinical skincare · Made for Indian skin · Dermatologist tested
            &amp; fragrance-free.
          </p>
          <p className="font-label text-label-sm text-on-surface-variant/80">
            Seravia products are cosmetics and are not intended to diagnose, treat or cure any
            disease.
          </p>
        </div>

        <div className="grid w-full grid-cols-2 gap-x-4 gap-y-3 sm:flex sm:w-auto sm:flex-wrap sm:items-center sm:gap-gutter-lg">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </footer>
  );
}
