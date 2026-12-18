import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/site/contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page grid gap-gutter-lg py-gutter-lg sm:gap-gutter-xl sm:py-gutter-xl lg:grid-cols-12 lg:items-start">
      <div className="flex flex-col gap-gutter-lg lg:col-span-5">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CLINICAL CARE DESK</span>
          <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            Ask about an order, an ingredient, or a routine.
          </h1>
          <p className="mt-4 max-w-md font-body text-body-md text-on-surface-variant">
            For medical treatment, please see a dermatologist in person. Our desk can help you choose
            among Seravia formulas and assist with orders.
          </p>
        </div>
        <div className="max-w-md rounded-xl border border-outline-variant bg-surface-low p-gutter-lg">
          <p className="font-mono text-mono-sm text-secondary">Direct support</p>
          <p className="mt-2 font-title text-title-md text-on-surface">care@seravia.life</p>
          <p className="mt-1 font-label text-label-sm text-on-surface-variant">
            Weekdays, 10:00–18:00 IST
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
