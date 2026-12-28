"use client";

import { usePathname } from "next/navigation";
import { Header } from "@/components/site/header";
import { Footer } from "@/components/site/footer";
import { CartDrawer } from "@/components/cart/drawer";
import { StoreSettingsProvider } from "@/components/site/store-settings-context";
import type { CardProduct } from "@/components/product/card";
import type { StoreSettings } from "@/lib/types";

export function StoreChrome({
  children,
  upsells,
  settings,
}: {
  children: React.ReactNode;
  upsells: CardProduct[];
  settings: StoreSettings | null;
}) {
  const pathname = usePathname();
  const minimal = pathname === "/checkout";

  return (
    <StoreSettingsProvider settings={settings}>
      {minimal ? null : <Header showAnnouncement={settings?.showAnnouncementBar !== false} />}
      <main className="seravia-page-enter">{children}</main>
      {minimal ? null : <Footer settings={settings} />}
      <CartDrawer upsells={upsells} />
    </StoreSettingsProvider>
  );
}
