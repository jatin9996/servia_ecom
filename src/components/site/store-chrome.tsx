"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartDrawer } from "@/components/cart/drawer";
import { SpecialOfferHost } from "@/components/promo/special-offer-host";
import type { CardProduct } from "@/components/product/card";

export function StoreChrome({
  children,
  upsells,
}: {
  children: React.ReactNode;
  upsells: CardProduct[];
}) {
  const pathname = usePathname();
  const minimal = pathname === "/checkout";

  return (
    <>
      {minimal ? null : <Header />}
      <main className="seravia-page-enter">{children}</main>
      {minimal ? null : <Footer />}
      <CartDrawer upsells={upsells} />
      <SpecialOfferHost />
    </>
  );
}
