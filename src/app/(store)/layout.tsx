import { StoreChrome } from "@/components/site/store-chrome";
import { toCard } from "@/lib/dto";
import { getStoreSettings, listProducts } from "@/server/data";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [products, settings] = await Promise.all([
    listProducts(),
    getStoreSettings(),
  ]);
  const upsells = products
    .filter((product) => product.active && product.stock > 0)
    .slice(0, 3)
    .map(toCard);

  return (
    <StoreChrome upsells={upsells} settings={settings}>
      {children}
    </StoreChrome>
  );
}
