import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/site/contact-form";
import { BRAND } from "@/lib/brand";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Seravia Lifesciences for product questions, order assistance and general support.",
};

export default function ContactPage() {
  return (
    <div className="page grid gap-gutter-lg py-gutter-lg sm:gap-gutter-xl sm:py-gutter-xl lg:grid-cols-12 lg:items-start">
      <div className="flex flex-col gap-gutter-lg lg:col-span-5">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CUSTOMER SUPPORT</span>
          <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            We&apos;re here to help.
          </h1>
          <p className="mt-4 max-w-md font-body text-body-md text-on-surface-variant">
            Have a question about our products, your order or your Seravia experience? Our team is
            here to assist you. Get in touch and we&apos;ll do our best to help.
          </p>
        </div>
        <div className="max-w-md rounded-xl border border-outline-variant bg-surface-low p-gutter-lg">
          <p className="font-mono text-mono-sm text-secondary">Customer support</p>
          <p className="mt-2 font-body text-sm text-on-surface-variant">
            For product enquiries, order assistance and general questions.
          </p>
          <p className="mt-3 font-title text-title-md text-on-surface">{BRAND.supportEmail}</p>
          <p className="mt-1 font-label text-label-sm text-on-surface-variant">{BRAND.hours}</p>
          <p className="mt-3 font-label text-label-sm text-on-surface-variant">
            Phone and registered address will appear here once published for your business.
          </p>
        </div>
        <div className="flex flex-wrap gap-gutter-md">
          <Link
            href="/shipping"
            className="font-label text-label-sm text-on-surface-variant underline underline-offset-4 hover:text-primary"
          >
            Shipping
          </Link>
          <Link
            href="/returns"
            className="font-label text-label-sm text-on-surface-variant underline underline-offset-4 hover:text-primary"
          >
            Returns
          </Link>
          <Link
            href="/faq"
            className="font-label text-label-sm text-on-surface-variant underline underline-offset-4 hover:text-primary"
          >
            FAQs
          </Link>
          <Link
            href="/privacy"
            className="font-label text-label-sm text-on-surface-variant underline underline-offset-4 hover:text-primary"
          >
            Privacy
          </Link>
        </div>
      </div>
      <div className="lg:col-span-7">
        <ContactForm />
      </div>
    </div>
  );
}
