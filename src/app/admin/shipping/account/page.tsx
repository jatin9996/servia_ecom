import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShiprocketAccountVerification } from "@/components/admin/shiprocket-account-verification";
import { nestFetch } from "@/lib/nest";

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
      <ShippingNav />
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">
          Shiprocket account verification
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Authenticate the Shiprocket API user and run read-only checks without creating a shipment.
        </p>
      </div>
      {result.ok ? (
        <ShiprocketAccountVerification overview={result.data} />
      ) : (
        <p className="font-body text-body-md text-error">{result.error}</p>
      )}
    </div>
  );
}
