import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/site/policy-layout";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description:
    "Frequently asked questions about Seravia Lifesciences products, orders, shipping and returns.",
};

const sections = [
  {
    title: "General",
    items: [
      {
        q: "What is Seravia Lifesciences?",
        a: "Seravia Lifesciences is a skincare-focused brand committed to offering a thoughtful and customer-centred skincare experience.",
      },
      {
        q: "How can I explore your products?",
        a: "Visit our Shop page to browse the available skincare collection. You can explore products by category and view individual product details.",
      },
      {
        q: "How do I select the right product?",
        a: "Review the product description, ingredients, intended use and suitability information. Choose products based on your individual skincare needs.",
      },
    ],
  },
  {
    title: "Products",
    items: [
      {
        q: "Where can I find product ingredients?",
        a: "The ingredient list and relevant product information are available on individual product pages and on the packaging.",
      },
      {
        q: "Are your products suitable for sensitive skin?",
        a: "Please check the suitability information and ingredients for each product. If you have sensitive skin or a known allergy, consider consulting a qualified dermatologist before use.",
      },
      {
        q: "How should I store skincare products?",
        a: "Follow the storage instructions mentioned on the product packaging.",
      },
    ],
  },
  {
    title: "Orders and payments",
    items: [
      {
        q: "How can I place an order?",
        a: "Browse our products, add your selections to your cart and proceed to checkout. Enter your delivery details and complete the available payment process.",
      },
      {
        q: "What payment methods are accepted?",
        a: "Available payment options are displayed during checkout, including prepaid methods and cash on delivery where offered.",
      },
      {
        q: "How can I check my order status?",
        a: "Use the Track Order option on our website, or contact our support team with your order number.",
      },
    ],
  },
  {
    title: "Shipping",
    items: [
      {
        q: "How long does delivery take?",
        a: "Estimated delivery timelines are displayed during checkout or communicated after order confirmation. Delivery across India is typically 3–6 days after dispatch, and may vary by location and logistics conditions.",
      },
      {
        q: "Do you provide order tracking?",
        a: "Where tracking is available, tracking information will be shared through the communication channel provided with your order.",
      },
    ],
  },
  {
    title: "Returns and refunds",
    items: [
      {
        q: "Can I return a product?",
        a: "Returns are subject to our published Returns and Refunds Policy. Unopened products may be returned within 7 days of delivery with prior approval.",
      },
      {
        q: "How long does a refund take?",
        a: "Approved refunds are processed according to our refund policy and the payment provider's processing timelines.",
      },
      {
        q: "What if I receive a damaged or incorrect product?",
        a: `Please contact our support team at ${BRAND.supportEmail} with your order details and clear photographs of the received product and packaging.`,
      },
    ],
  },
] as const;

export default async function FaqPage() {
  const cms = await getPublishedPage("faq");
  if (cms && (cms.body || cms.faqItems?.length)) {
    return (
      <PolicyLayout active="faq" title={cms.title}>
        <CmsPageBody page={cms} />
      </PolicyLayout>
    );
  }
  return (
    <PolicyLayout active="faq" title="Frequently Asked Questions">
      {sections.map((section) => (
        <div key={section.title} className="space-y-4">
          <h2 className="font-title text-title-lg text-on-surface">{section.title}</h2>
          {section.items.map((item) => (
            <div key={item.q}>
              <h3 className="font-label text-label-lg text-on-surface">{item.q}</h3>
              <p className="mt-1">{item.a}</p>
            </div>
          ))}
        </div>
      ))}
      <p className="!mt-6">
        Still need help?{" "}
        <Link href="/contact" className="text-primary underline underline-offset-4">
          Contact us
        </Link>{" "}
        or email{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>
        .
      </p>
    </PolicyLayout>
  );
}
