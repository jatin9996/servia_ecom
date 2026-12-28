import { notFound } from "next/navigation";
import { nestFetch } from "@/lib/nest";
import { listProducts } from "@/server/data";
import type { Bundle } from "@/lib/types";
import { BundleForm } from "@/components/admin/bundle-form";

export const dynamic = "force-dynamic";

export default async function EditBundlePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [res, products] = await Promise.all([
    nestFetch<Bundle>(`/admin/bundles/${encodeURIComponent(id)}`, { auth: true }),
    listProducts({ admin: true, limit: 100 }),
  ]);
  if (!res.ok || !res.data) notFound();

  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        Edit bundle: {res.data.name}
      </h1>
      <div className="mt-6">
        <BundleForm bundle={res.data} products={products} />
      </div>
    </div>
  );
}
