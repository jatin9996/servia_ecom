import type { Metadata } from "next";
import { PolicyLayout } from "@/components/site/policy-layout";
import { CmsPageBody } from "@/components/site/cms-page-body";
import { BRAND } from "@/lib/brand";
import { getPublishedPage } from "@/server/data";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Seravia Lifesciences collects, uses and protects personal information when you shop with us.",
};

export default async function PrivacyPage() {
  const cms = await getPublishedPage("privacy");
  if (cms && cms.body) {
    return (
      <PolicyLayout active="privacy" title={cms.title}>
        <CmsPageBody page={cms} />
      </PolicyLayout>
    );
  }
  return (
    <PolicyLayout active="privacy" title="Privacy Policy">
      <p>
        Seravia Lifesciences respects your privacy and is committed to handling your personal
        information responsibly. This Privacy Policy explains what information we collect, how we use
        it and the choices available to you when using our website.
      </p>
      <p className="font-label text-label-sm text-on-surface-variant">
        Effective date: 1 January {BRAND.copyrightYear}. This summary reflects our current store
        practices and should be reviewed periodically against applicable Indian law for your
        business.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">1. Information We Collect</h2>
      <p>Depending on how you use our website, we may collect:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Name</li>
        <li>Email address</li>
        <li>Mobile number</li>
        <li>Billing and shipping address</li>
        <li>Order and transaction information</li>
        <li>Customer support communications</li>
        <li>Reviews you choose to publish</li>
        <li>Website usage and technical information</li>
      </ul>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">2. How We Use Your Information</h2>
      <p>We may use your information to:</p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Process and fulfil orders.</li>
        <li>Provide order confirmations and delivery updates.</li>
        <li>Respond to customer enquiries.</li>
        <li>Improve our website and services.</li>
        <li>Communicate relevant product information and offers, where permitted.</li>
        <li>Prevent fraudulent or unauthorised transactions.</li>
        <li>Meet applicable legal and regulatory obligations.</li>
      </ul>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">3. Payment Information</h2>
      <p>
        Payments are processed through supported third-party payment providers (including Razorpay
        when live keys are connected). We do not store complete payment card details on our website
        servers. Passwords are hashed. Payment information is handled according to the applicable
        provider&apos;s security practices.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">4. Sharing of Information</h2>
      <p>
        We do not sell personal data. We may share relevant information with service providers
        involved in operating our business, including:
      </p>
      <ul className="list-disc space-y-1 pl-5">
        <li>Payment processing providers</li>
        <li>Logistics and delivery partners</li>
        <li>Website hosting and infrastructure providers</li>
        <li>Customer communication service providers</li>
        <li>Professional advisers and authorities where legally required</li>
      </ul>
      <p>Desk enquiries are visible only inside the Seravia admin panel.</p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">5. Cookies</h2>
      <p>
        Our website may use cookies and similar technologies to improve functionality, understand
        website usage and enhance the customer experience.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">6. Data Security</h2>
      <p>
        We take reasonable technical and organisational measures to protect personal information
        against unauthorised access, disclosure, alteration or loss.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">7. Your Rights</h2>
      <p>
        Subject to applicable law, you may have rights to access, correct or request deletion of your
        personal information. You may also contact us regarding marketing communication preferences.
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">8. Contact Information</h2>
      <p>
        For privacy-related enquiries:{" "}
        <a href={`mailto:${BRAND.supportEmail}`} className="text-primary underline underline-offset-4">
          {BRAND.supportEmail}
        </a>
      </p>

      <h2 className="!mt-6 font-title text-title-lg text-on-surface">9. Policy Updates</h2>
      <p>
        We may update this Privacy Policy when necessary. Any revised version will be published on
        this page with the updated effective date.
      </p>
    </PolicyLayout>
  );
}
