import { listProducts } from "@/server/data";
import { BundleForm } from "@/components/admin/bundle-form";

export const dynamic = "force-dynamic";

export default async function NewBundlePage() {
  const products = await listProducts({ admin: true, limit: 100 });
  return (
    <div>
      <span className="font-mono text-mono-sm text-secondary">CATALOG</span>
      <h1 className="mt-2 font-headline text-headline-md text-on-surface">
        New combo bundle
      </h1>
      <div className="mt-6">
        <BundleForm products={products} />
      </div>
    </div>
  );
}
