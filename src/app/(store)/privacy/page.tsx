import type { Metadata } from "next";
import { PolicyLayout } from "@/components/site/policy-layout";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <PolicyLayout active="privacy" title="Privacy">
      <p>
        We store the name, email, phone and address you give us to fulfil an order, and the reviews
        you choose to publish.
      </p>
      <p>
        Passwords are hashed. Payment card and UPI details are handled by Razorpay when live keys are
        set. Seravia does not store full card numbers.
      </p>
      <p>
        We do not sell personal data. Desk enquiries are visible only inside the admin panel.
      </p>
    </PolicyLayout>
  );
}
