import Link from "next/link";
import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShiprocketAccountVerification } from "@/components/admin/shiprocket-account-verification";
import { nestFetch } from "@/lib/nest";
import { formatUserError } from "@/lib/format-error";

export default async function Page() {
  const result = await nestFetch<{
    shippingMode: string;
    liveShippingActive: boolean;
    mpsEnabled: boolean;
    credentialsConfigured: boolean;
    execution: string;
    checks: Record<string, string>;
    verifiedAt?: Record<string, string>;
    details?: Record<string, unknown>;
    readiness?: {
      authentication: string;
      registeredPickupLocation: string;
      pickupConfiguration: string;
      pickupPinMatch: string;
      walletBalance: string;
      serviceabilityVerification: string;
      liveShipmentReadiness: string;
      explanations: string[];
    };
  }>("/admin/shipping/diagnostics", { auth: true });

  return (
    <div className="flex flex-col gap-gutter-lg">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-mono-sm text-secondary">SHIPPING &amp; LOGISTICS</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Shipping account
          </h1>
          <p className="mt-1 max-w-2xl font-body text-body-md text-on-surface-variant">
            Verify carrier connectivity, confirm your registered warehouse and PIN code, check wallet balance, and validate delivery routes without creating shipments.
          </p>
        </div>
        <Link href="/admin/shipping/settings" className="btn-line shrink-0">
          Manage Shipping Settings
        </Link>
      </div>
      <ShippingNav />
      {result.ok ? (
        <ShiprocketAccountVerification overview={result.data} />
      ) : (
        <div className="rounded-xl border border-error/30 bg-error/5 p-4">
          <p className="font-title text-title-md text-error">Unable to load shipping account</p>
          <p className="mt-1 font-body text-body-md text-on-surface-variant">
            {formatUserError(result.error, "Shipping account details are temporarily unavailable. Please try again.")}
          </p>
        </div>
      )}
    </div>
  );
}
