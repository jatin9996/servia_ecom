import type { Metadata } from "next";
import { PolicyLayout } from "@/components/site/policy-layout";

export const metadata: Metadata = { title: "Returns" };

export default function ReturnsPage() {
  return (
    <PolicyLayout active="returns" title="Returns">
      <p>
        Unopened products can be returned within 7 days of delivery. Write to care@seravia.life with
        your order number.
      </p>
      <p>
        Opened skincare cannot be resold, so we do not accept returns on used bottles unless the
        product arrived damaged or incorrect. Photograph the parcel and we will replace it.
      </p>
      <p>
        Prepaid refunds go back to the original method. Seravia Points used on a cancelled order are
        restored to the account.
      </p>
    </PolicyLayout>
  );
}
