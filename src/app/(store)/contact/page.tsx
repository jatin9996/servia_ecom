import type { Metadata } from "next";
import { ContactForm } from "@/components/site/contact-form";

export const metadata: Metadata = { title: "Contact" };

export default function ContactPage() {
  return (
    <div className="page grid gap-10 py-14 lg:grid-cols-[0.95fr_1.05fr] lg:items-start">
      <div className="space-y-6">
        <div>
          <p className="eyebrow">Formulation desk</p>
          <h1 className="mt-2 font-serif text-5xl tracking-tight text-ink">
            Ask about an order, an ingredient, or a routine.
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-ink/75">
            For medical treatment, please see a dermatologist in person. Our desk can help you choose among Seravia formulas and assist with orders.
          </p>
        </div>
        <div className="max-w-md rounded-xl border border-line bg-ivory p-5 text-sm">
          <p className="eyebrow">Direct support</p>
          <p className="mt-2 font-medium text-ink">care@seravia.life</p>
          <p className="mt-1 text-stone">Weekdays, 10:00–18:00 IST</p>
        </div>
      </div>
      <ContactForm />
    </div>
  );
}
