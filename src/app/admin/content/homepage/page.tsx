import { nestFetch } from "@/lib/nest";
import { listProducts } from "@/server/data";
import type { Bundle, StoreSettings } from "@/lib/types";
import { ContentTabs } from "@/components/admin/content-tabs";
import { HomepageContentForm } from "@/components/admin/homepage-content-form";

export const dynamic = "force-dynamic";

export default async function AdminHomepageContentPage() {
  const [settingsRes, products, bundlesRes] = await Promise.all([
    nestFetch<StoreSettings>("/admin/store-settings", { auth: true }),
    listProducts({ admin: true, limit: 100 }),
    nestFetch<Bundle[]>("/admin/bundles", { auth: true }),
  ]);

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">WEBSITE</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        Homepage Content
      </h1>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        Manage promotional artwork, gallery images, brand philosophy, and featured products or combos.
      </p>
      <ContentTabs active="homepage" />
      {settingsRes.ok && settingsRes.data ? (
        <HomepageContentForm
          initial={settingsRes.data}
          products={products}
          bundles={bundlesRes.ok && Array.isArray(bundlesRes.data) ? bundlesRes.data : []}
        />
      ) : (
        <div className="mt-6 rounded border border-error bg-error/10 px-4 py-3 text-body-sm text-error">
          {!settingsRes.ok ? settingsRes.error : "Could not load homepage settings."}
        </div>
      )}
    </div>
  );
}
