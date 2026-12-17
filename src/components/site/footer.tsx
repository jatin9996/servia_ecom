import Link from "next/link";
import { CONCERNS } from "@/lib/catalog";
import { Logo } from "@/components/site/logo";

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-ink text-ivory">
      <div className="page grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo tone="ivory" />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">
            Doctor-owned. Doctor-formulated. Clinical skincare engineered for Indian skin and climate.
          </p>
          <p className="mt-4 text-xs font-medium uppercase tracking-[0.14em] text-ivory/55">
            Doctor’s Science · Trusted Care
          </p>
          <div className="mt-6 flex flex-wrap gap-1.5 text-[10px] font-medium uppercase tracking-wider text-ivory/80">
            {["UPI", "Cards", "Netbanking", "COD"].map((method) => (
              <span key={method} className="rounded border border-ivory/20 px-2 py-1">
                {method}
              </span>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow text-ivory/55">Shop by concern</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
            <li><Link href="/shop" className="transition hover:text-ivory hover:underline">All formulas</Link></li>
            <li><Link href="/bundles" className="transition hover:text-ivory hover:underline">Routine kits</Link></li>
            {CONCERNS.map((concern) => (
              <li key={concern.slug}>
                <Link href={`/concern/${concern.slug}`} className="transition hover:text-ivory hover:underline">
                  {concern.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="eyebrow text-ivory/55">Clinical care</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
            <li><Link href="/routine" className="transition hover:text-ivory hover:underline">Find your routine</Link></li>
            <li><Link href="/ingredients" className="transition hover:text-ivory hover:underline">Ingredient index</Link></li>
            <li><Link href="/about" className="transition hover:text-ivory hover:underline">Why Seravia</Link></li>
            <li><Link href="/contact" className="transition hover:text-ivory hover:underline">Ask the desk</Link></li>
          </ul>
        </div>

        <div>
          <p className="eyebrow text-ivory/55">Orders & help</p>
          <ul className="mt-4 space-y-2.5 text-sm text-ivory/85">
            <li><Link href="/track-order" className="transition hover:text-ivory hover:underline">Track your order</Link></li>
            <li><Link href="/shipping" className="transition hover:text-ivory hover:underline">Shipping & COD</Link></li>
            <li><Link href="/returns" className="transition hover:text-ivory hover:underline">Returns & refunds</Link></li>
            <li><Link href="/privacy" className="transition hover:text-ivory hover:underline">Privacy policy</Link></li>
            <li><Link href="/account" className="transition hover:text-ivory hover:underline">Account & Seravia Points</Link></li>
          </ul>
          <div className="mt-6 rounded-md border border-ivory/15 bg-ivory/5 p-3 text-xs text-ivory/75">
            <p className="font-medium text-ivory">Formulation Desk</p>
            <p className="mt-1">care@seravia.life</p>
            <p className="text-ivory/55">Mon–Fri, 10:00–18:00 IST</p>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="page flex flex-col gap-2 py-5 text-xs leading-relaxed text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            Seravia products are cosmetics and are not intended to diagnose, treat or cure any disease. Patch-test before use; consult a dermatologist during pregnancy before starting retinoids or acids.
          </p>
          <p className="shrink-0 text-ivory/50">© {new Date().getFullYear()} Seravia Lifesciences</p>
        </div>
      </div>
    </footer>
  );
}
