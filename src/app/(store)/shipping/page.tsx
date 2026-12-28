import type { Metadata } from "next";
import Link from "next/link";
import { PolicyLayout } from "@/components/site/policy-layout";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { FREE_SHIPPING_AT, SHIPPING_FEE, inr } from "@/lib/pricing";
import { getPublishedPage, getStoreSettings } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Shipping & Delivery",
  description:
    "How Seravia Lifesciences processes, ships and delivers skincare orders across serviceable locations in India.",
};

export default async function ShippingPage() {
  const [cms, settings] = await Promise.all([
    getPublishedPage("shipping"),
    getStoreSettings(),
  ]);
  if (cms && cms.body) {
    return (
      <PolicyLayout active="shipping" title={cms.title}>
        <CmsPageBody page={cms} />
      </PolicyLayout>
    );
  }
  const freeAt = settings?.effectiveFreeShippingThreshold ?? FREE_SHIPPING_AT;
  const flatFee = settings?.effectiveFlatShippingFee ?? SHIPPING_FEE;
  return (
    <PolicyLayout active="shipping" title="Shipping & Delivery Policy">
      <p>
        At Seravia Lifesciences, we aim to make receiving your skincare essentials as convenient as
        placing your order. This policy explains how orders are processed, shipped and delivered.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">1. Order Processing</h2>
      <p>
        Orders are processed after successful order confirmation and payment verification, where
        applicable. Orders placed before 2:00 pm IST on a working day are typically prepared for
        dispatch the same day. Processing timelines may vary depending on order volume, product
        availability and operational requirements.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">2. Shipping Locations</h2>
      <p>
        We currently deliver to the serviceable locations displayed during checkout. Delivery
        availability may depend on the courier service and the destination PIN code.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">3. Delivery Timelines</h2>
      <p>
        Delivery across India is typically 3–6 days after dispatch. Estimated timelines are also
        shown during checkout or in your order confirmation. Delivery may be affected by weather,
        logistics disruptions, public holidays or other circumstances beyond our control.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">4. Shipping Charges</h2>
      <p>
        Shipping is free on merchandise of {inr(freeAt)} or more. Below that, a flat{" "}
        {inr(flatFee)} covers dispatch. Applicable charges are always displayed during checkout
        before payment confirmation. Prices include GST under HSN 3304 where applicable.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">5. Order Tracking</h2>
      <p>
        Once your order has been shipped, tracking details will be shared through the communication
        channels provided with your order. You can also use{" "}
        <Link href="/track-order" className="text-primary underline underline-offset-4">
          Track Order
        </Link>{" "}
        on our website.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">6. Incorrect Address</h2>
      <p>
        Customers are responsible for providing accurate delivery information when placing an order.
        Please contact our support team immediately if you identify an error in your delivery
        details.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">7. Delivery Issues</h2>
      <p>
        If your order is delayed, marked delivered but not received, or encounters a delivery issue,
        contact our customer support team with your order number.
      </p>
      <p>
        Contact:{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>{" "}
        · {BRAND.hours}
      </p>
    </PolicyLayout>
  );
}
