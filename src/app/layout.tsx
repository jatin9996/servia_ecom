import type { Metadata } from "next";
import { AuthProvider } from "@/components/auth/auth-context";
import { CartProvider } from "@/components/cart/cart-context";
import { WishlistProvider } from "@/components/product/wishlist-context";
import { ToastProvider } from "@/components/site/toast-context";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://seravia.life";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Seravia — Doctor-Developed Clinical Skincare",
    template: "%s · Seravia",
  },
  description:
    "Seravia Lifesciences is doctor-owned clinical skincare formulated for Indian skin and climate. Named actives, stated concentrations, and routines for pigmentation, acne, tanning and barrier stress.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Seravia",
    title: "Seravia — Doctor-Developed Clinical Skincare",
    description:
      "Doctor-owned clinical skincare for Indian skin and climate. Named actives, stated concentrations, routines that hold.",
    images: [
      {
        url: "/stitch/storefront/image_1.png",
        width: 1200,
        height: 630,
        alt: "Seravia clinical skincare",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Seravia — Doctor-Developed Clinical Skincare",
    description:
      "Doctor-owned clinical skincare for Indian skin and climate.",
    images: ["/stitch/storefront/image_1.png"],
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;500;600&family=Spline+Sans+Mono:wght@500&family=Syne:wght@600;700&display=swap"
          rel="stylesheet"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block"
          rel="stylesheet"
        />
      </head>
      <body className="font-sans antialiased">
        <AuthProvider>
          <ToastProvider>
            <CartProvider>
              <WishlistProvider>{children}</WishlistProvider>
            </CartProvider>
          </ToastProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
