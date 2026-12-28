import type { Metadata } from "next";
import Link from "next/link";
import { ContactForm } from "@/components/site/contact-form";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { getPublishedPage, getStoreSettings } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact Seravia Lifesciences for product questions, order assistance and general support.",
};

function whatsappHref(num: string) {
  const digits = num.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export default async function ContactPage() {
  const [settings, cms] = await Promise.all([
    getStoreSettings(),
    getPublishedPage("contact"),
  ]);

  const email = settings?.supportEmail?.trim() || null;
  const phone = settings?.supportPhone?.trim() || null;
  const whatsapp = settings?.whatsappNumber?.trim() || null;
  const waUrl = whatsapp ? whatsappHref(whatsapp) : null;
  const hours = settings?.supportHours?.trim() || null;
  const address = settings?.registeredAddress?.trim() || null;
  const hasAnyContact = Boolean(email || phone || whatsapp || hours || address);

  return (
    <div className="page grid gap-gutter-lg py-gutter-lg sm:gap-gutter-xl sm:py-gutter-xl lg:grid-cols-12 lg:items-start">
      <div className="flex flex-col gap-gutter-lg lg:col-span-5">
        <div>
          <span className="font-mono text-mono-sm text-secondary">CUSTOMER SUPPORT</span>
          <h1 className="mt-2 font-headline text-headline-lg-mobile text-on-surface lg:text-headline-lg">
            {cms?.title || "We're here to help."}
          </h1>
          <div className="mt-4 max-w-md space-y-3 font-body text-body-md text-on-surface-variant">
            {cms ? (
              <CmsPageBody page={cms} />
            ) : (
              <p>
                Have a question about our products, your order or your Seravia experience? Our team
                is here to assist you. Get in touch and we&apos;ll do our best to help.
              </p>
            )}
          </div>
        </div>
        {hasAnyContact ? (
          <div className="max-w-md rounded-xl border border-outline-variant bg-surface-low p-gutter-lg space-y-2">
            <p className="font-mono text-mono-sm text-secondary">Customer support</p>
            {email ? (
              <p className="font-title text-title-md text-on-surface">
                <a href={`mailto:${email}`} className="hover:text-primary hover:underline">
                  {email}
                </a>
              </p>
            ) : null}
            {phone ? (
              <p className="font-label text-label-sm text-on-surface">
                Phone:{" "}
                <a
                  href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                  className="text-primary underline underline-offset-4"
                >
                  {phone}
                </a>
              </p>
            ) : null}
            {waUrl && whatsapp ? (
              <p className="font-label text-label-sm text-on-surface">
                WhatsApp:{" "}
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary underline underline-offset-4"
                >
                  {whatsapp}
                </a>
              </p>
            ) : null}
            {hours ? (
              <p className="font-label text-label-sm text-on-surface-variant">{hours}</p>
            ) : null}
            {address ? (
              <p className="font-label text-label-sm text-on-surface-variant whitespace-pre-line">
                {address}
              </p>
            ) : null}
          </div>
        ) : null}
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
