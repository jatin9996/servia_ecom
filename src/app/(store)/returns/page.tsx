import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/site/policy-layout";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Returns & Refunds",
  description:
    "Seravia Lifesciences returns, cancellations and refunds policy for skincare orders.",
};

export default async function ReturnsPage() {
  const cms = await getPublishedPage("returns");
  if (cms && cms.body) {
    return (
      <PolicyLayout active="returns" title={cms.title}>
        <CmsPageBody page={cms} />
      </PolicyLayout>
    );
  }
  return (
    <PolicyLayout active="returns" title="Returns, Cancellations & Refunds">
      <p>
        At Seravia Lifesciences, customer satisfaction matters to us. We encourage customers to
        review product information carefully before placing an order. This policy explains how
        cancellation, returns and refunds are handled.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">1. Order Cancellation</h2>
      <p>
        Cancellation requests may be submitted before an order is dispatched. Once an order has been
        shipped, cancellation may no longer be possible. Contact our support team as soon as
        possible for assistance.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">
        2. Damaged or Incorrect Products
      </h2>
      <p>
        If you receive a damaged, defective or incorrect product, please contact us within 48 hours
        of delivery. Please provide:
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Order number</li>
        <li>Product name</li>
        <li>Description of the issue</li>
        <li>Clear photographs of the product and packaging</li>
      </ul>
      <p>Our team will review the request and communicate the next steps, including replacement where appropriate.</p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">3. Return Eligibility</h2>
      <p>
        Unopened products may be returned within 7 days of delivery, subject to product condition and
        applicable legal requirements. Write to{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>{" "}
        with your order number before sending anything back.
      </p>
      <p>
        For hygiene and safety reasons, opened or used skincare products are not eligible for return
        except where required by law or where the product is defective, damaged or incorrectly
        supplied.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">4. Refund Process</h2>
      <p>
        Approved prepaid refunds are processed to the original payment method. The time for a refund
        to appear may depend on the payment provider and banking institution. Seravia Points used on
        a cancelled or refunded order are restored to the account where applicable.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">5. Non-Returnable Situations</h2>
      <p>Products may not qualify for return in situations such as:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Products returned without prior approval.</li>
        <li>Products damaged due to improper handling after delivery.</li>
        <li>Products that do not meet the published return conditions.</li>
      </ul>
      <p>
        These limitations do not affect rights available to customers under applicable law.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">6. Contact for Returns</h2>
      <p>
        Email:{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>
      </p>
      <p>
        Include your order number and relevant details when contacting us. You can also use our{" "}
        <Link href="/contact" className="text-primary underline underline-offset-4">
          contact form
        </Link>
        .
      </p>
    </PolicyLayout>
  );
}
