import Link from "next/link";
import { LandingNewsletter } from "@/components/home/landing-newsletter";
import { Logo } from "@/components/site/logo";
import { BRAND } from "@/lib/brand";
import { CATEGORIES } from "@/lib/catalog";
import type { StoreSettings } from "@/lib/types";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/shop", label: "Shop" },
  { href: "/bundles", label: "Combo kits" },
  { href: "/about", label: "About Us" },
  { href: "/why-seravia", label: "Why Seravia" },
  { href: "/guide", label: "Skincare Guide" },
  { href: "/contact", label: "Contact Us" },
] as const;

const supportLinks = [
  { href: "/faq", label: "FAQs" },
  { href: "/track-order", label: "Track Order" },
  { href: "/shipping", label: "Shipping & Delivery" },
  { href: "/returns", label: "Returns & Refunds" },
  { href: "/contact", label: "Contact Support" },
] as const;

const legalLinks = [
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/disclaimer", label: "Disclaimer" },
] as const;

function whatsappHref(num: string) {
  const digits = num.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export function Footer({ settings }: { settings?: StoreSettings | null }) {
  const brandName = settings?.brandName?.trim() || BRAND.name;
  const supportEmail = settings?.supportEmail?.trim() || null;
  const supportPhone = settings?.supportPhone?.trim() || null;
  const whatsapp = settings?.whatsappNumber?.trim() || null;
  const waUrl = whatsapp ? whatsappHref(whatsapp) : null;
  const hours = settings?.supportHours?.trim() || null;
  const address = settings?.registeredAddress?.trim() || null;
  const gstin = settings?.gstin?.trim() || null;

  const socials = [
    { label: "Instagram", href: settings?.instagramUrl?.trim() || null },
    { label: "Facebook", href: settings?.facebookUrl?.trim() || null },
    { label: "YouTube", href: settings?.youtubeUrl?.trim() || null },
    { label: "LinkedIn", href: settings?.linkedinUrl?.trim() || null },
  ].filter((s): s is { label: string; href: string } => Boolean(s.href));

  return (
    <footer className="mt-section-md border-t border-outline-variant bg-surface-low">
      <div className="page grid gap-gutter-xl py-gutter-xl md:grid-cols-2 lg:grid-cols-12">
        <div className="flex flex-col gap-3 lg:col-span-4">
          <Logo compact />
          <p className="font-label text-label-sm text-secondary">{BRAND.tagline}</p>
          <p className="max-w-sm font-body text-sm text-pretty text-on-surface-variant">
            Thoughtful skincare. Everyday confidence. Discover a considered approach to skincare
            with {brandName} — products designed to complement your everyday skincare journey.
          </p>
          <p className="font-label text-label-sm text-on-surface-variant/80">
            Seravia products are cosmetics and are not intended to diagnose, treat or cure any
            disease.
          </p>
          {supportEmail ? (
            <a
              href={`mailto:${supportEmail}`}
              className="font-label text-label-sm text-primary underline underline-offset-4"
            >
              {supportEmail}
            </a>
          ) : null}
          {supportPhone ? (
            <a
              href={`tel:${supportPhone.replace(/[^\d+]/g, "")}`}
              className="font-label text-label-sm text-primary underline underline-offset-4"
            >
              {supportPhone}
            </a>
          ) : null}
          {waUrl && whatsapp ? (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-label text-label-sm text-primary underline underline-offset-4"
            >
              WhatsApp: {whatsapp}
            </a>
          ) : null}
          {hours ? (
            <p className="font-label text-label-sm text-on-surface-variant">{hours}</p>
          ) : null}
          {address ? (
            <p className="font-label text-label-sm text-on-surface-variant whitespace-pre-line">
              {address}
            </p>
          ) : null}
          {gstin ? (
            <p className="font-mono text-mono-sm text-on-surface-variant">GSTIN: {gstin}</p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-gutter-lg sm:grid-cols-3 lg:col-span-5">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
              Products
            </p>
            <ul className="mt-3 space-y-2">
              {CATEGORIES.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={`/shop?category=${category.slug}`}
                    className="font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
                  >
                    {category.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
              Quick links
            </p>
            <ul className="mt-3 space-y-2">
              {quickLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
              Support
            </p>
            <ul className="mt-3 space-y-2">
              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
            <p className="mt-6 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
              Legal
            </p>
            <ul className="mt-3 space-y-2">
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="lg:col-span-3">
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
            Newsletter
          </p>
          <h2 className="mt-2 font-title text-title-md text-on-surface">
            Stay connected with Seravia.
          </h2>
          <p className="mt-2 font-body text-sm text-pretty text-on-surface-variant">
            Get the latest product updates, skincare insights and exclusive news delivered to your
            inbox.
          </p>
          <div className="mt-3 [&_button]:w-full [&_form]:max-w-none [&_form]:flex-col">
            <LandingNewsletter idPrefix="footer-newsletter" />
          </div>
        </div>
      </div>

      <div className="border-t border-outline-variant">
        <div className="page flex flex-col gap-2 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-label text-label-sm text-on-surface-variant">
            © {BRAND.copyrightYear} {settings?.legalName?.trim() || brandName}. All Rights Reserved.
          </p>
          {socials.length > 0 ? (
            <div className="flex flex-wrap gap-4">
              {socials.map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-label text-label-sm text-on-surface-variant underline-offset-4 hover:text-primary hover:underline"
                >
                  {s.label}
                </a>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
