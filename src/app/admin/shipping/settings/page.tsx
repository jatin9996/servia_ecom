import { ShippingNav } from "@/components/admin/shipping-nav";
import { ShippingSettingsForm } from "@/components/admin/shipping-settings-form";
import { shippingSettings } from "@/server/data";

export default async function Page() {
  const settings = await shippingSettings();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <ShippingNav />
      <div>
        <h1 className="font-headline text-headline-md text-on-surface">Shipping settings</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Enter the real warehouse pickup details. Placeholder nicknames, PIN codes, phones and addresses are rejected. Credentials stay on the API server.
        </p>
      </div>
      {settings ? <ShippingSettingsForm initial={settings} /> : <p>Could not load settings.</p>}
    </div>
  );
}
