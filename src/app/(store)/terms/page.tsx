import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/site/policy-layout";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms & Conditions for using the Seravia Lifesciences website and placing orders.",
};

export default async function TermsPage() {
  const cms = await getPublishedPage("terms");
  if (cms && cms.body) {
    return (
      <PolicyLayout active="terms" title={cms.title}>
        <CmsPageBody page={cms} />
      </PolicyLayout>
    );
  }
  return (
    <PolicyLayout active="terms" title="Terms & Conditions">
      <p>Welcome to Seravia Lifesciences.</p>
      <p>By accessing or using our website, you agree to the following Terms &amp; Conditions.</p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">1. Website Usage</h2>
      <p>
        You agree to use this website for lawful purposes and in a manner that does not interfere
        with its operation or the rights of others.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">2. Product Information</h2>
      <p>
        We make reasonable efforts to display accurate product descriptions, images, pricing and
        availability. However, minor variations in packaging, presentation or product information may
        occur. Customers should refer to the actual product packaging for complete ingredients,
        usage directions and warnings.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">3. Pricing and Payments</h2>
      <p>
        All applicable product prices and charges will be displayed during checkout. We reserve the
        right to correct pricing or listing errors and update product information, subject to
        applicable law. Prices include GST where applicable.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">4. Orders and Acceptance</h2>
      <p>
        An order submission does not necessarily constitute final acceptance. Orders may be subject
        to availability, payment verification and other applicable checks. Orders confirm when
        payment is captured or when you choose cash on delivery, as applicable.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">5. Shipping and Delivery</h2>
      <p>
        Delivery timelines are estimates and may vary depending on location and logistics
        conditions. Please refer to our{" "}
        <Link href="/shipping" className="text-primary underline underline-offset-4">
          Shipping &amp; Delivery Policy
        </Link>{" "}
        for more details.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">6. Returns and Refunds</h2>
      <p>
        Returns, cancellations and refunds are governed by our published{" "}
        <Link href="/returns" className="text-primary underline underline-offset-4">
          Returns &amp; Refunds Policy
        </Link>{" "}
        and applicable consumer protection laws.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">7. Intellectual Property</h2>
      <p>
        Website content, branding, logos, images, designs and other materials are owned by or
        licensed to Seravia Lifesciences, unless otherwise stated. Unauthorised use, reproduction or
        distribution is prohibited.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">8. Limitation of Liability</h2>
      <p>
        To the extent permitted by applicable law, Seravia Lifesciences shall not be responsible for
        indirect or consequential losses arising from the use of the website. Nothing in these Terms
        excludes or limits rights or liabilities that cannot legally be excluded or limited.
      </p>
      <p>
        Seravia products are cosmetics and are not intended to diagnose, treat or cure any disease.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">9. Changes to Terms</h2>
      <p>
        We may update these Terms &amp; Conditions from time to time. The revised terms will be
        published on this page.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">10. Contact</h2>
      <p>
        For questions regarding these terms:{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>
      </p>
    </PolicyLayout>
  );
}
