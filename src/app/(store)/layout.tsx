import { StoreChrome } from "@/components/site/store-chrome";
import { toCard } from "@/lib/dto";
import { listProducts } from "@/server/data";

export const dynamic = "force-dynamic";

const UPSELL_SLUGS = ["amino-cleanser", "spf-50-fluid", "ceramide-barrier-cream"];

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const products = await listProducts();
  const upsells = products
    .filter((product) => UPSELL_SLUGS.includes(product.slug))
    .map(toCard);

  return <StoreChrome upsells={upsells}>{children}</StoreChrome>;
}
