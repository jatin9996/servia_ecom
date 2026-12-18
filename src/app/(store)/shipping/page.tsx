import type { Metadata } from "next";
import { PolicyLayout } from "@/components/site/policy-layout";

export const metadata: Metadata = { title: "Shipping" };

export default function ShippingPage() {
  return (
    <PolicyLayout active="shipping" title="Shipping">
      <p>
        Orders placed before 2 pm IST on a working day leave our fulfilment desk the same day.
        Delivery across India is typically 3–6 days.
      </p>
      <p>
        Shipping is free on merchandise of ₹499 or more. Below that, a flat ₹49 covers dispatch.
      </p>
      <p>
        Cash on delivery is available at checkout. Prepaid orders use Seravia Pay — UPI, cards,
        netbanking and wallets — settled through Razorpay when live keys are connected.
      </p>
      <p>Prices include GST under HSN 3304. You will see the tax portion on the order summary.</p>
    </PolicyLayout>
  );
}
