import { nestFetch } from "@/lib/nest";
import type { StoreSettings } from "@/lib/types";
import { StoreSettingsForm } from "@/components/admin/store-settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const res = await nestFetch<StoreSettings>("/admin/store-settings", {
    auth: true,
  });

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">CONFIGURATION</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        Store Settings
      </h1>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        Manage public business details, contact links, social profiles, shipping rules, and homepage visibility.
      </p>
      <div className="mt-6">
        {res.ok && res.data ? (
          <StoreSettingsForm initial={res.data} />
        ) : (
          <div className="rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
            {!res.ok ? res.error : "Could not load store settings."}
          </div>
        )}
      </div>
    </div>
  );
}
