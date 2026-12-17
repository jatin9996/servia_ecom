import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartDrawer } from "@/components/cart/drawer";
import { store } from "@/lib/store";
import { toCard } from "@/lib/dto";

export const dynamic = "force-dynamic";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const upsells = store.products
    .filter(
      (product) =>
        product.active &&
        ["amino-cleanser", "spf-50-fluid", "ceramide-barrier-cream"].includes(
          product.slug
        )
    )
    .map(toCard);

  return (
    <>
      <Header />
      <main>{children}</main>
      <Footer />
      <CartDrawer upsells={upsells} />
    </>
  );
}
