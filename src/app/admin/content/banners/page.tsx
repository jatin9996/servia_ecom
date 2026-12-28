import { nestFetch } from "@/lib/nest";
import type { HeroBanner } from "@/lib/types";
import { ContentTabs } from "@/components/admin/content-tabs";
import { HeroBannersAdmin } from "@/components/admin/hero-banners-admin";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const res = await nestFetch<HeroBanner[]>("/admin/banners", { auth: true });
  const banners = res.ok && Array.isArray(res.data) ? res.data : [];

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">WEBSITE</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        Homepage Banners
      </h1>
      <p className="mt-1 text-body-sm text-on-surface-variant">
        Manage desktop and mobile hero banners reusing your existing media library.
      </p>
      <ContentTabs active="banners" />
      <HeroBannersAdmin initial={banners} />
    </div>
  );
}
