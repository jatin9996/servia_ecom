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
    default: "Seravia Lifesciences | Discover Thoughtful Skincare Essentials",
    template: "%s · Seravia",
  },
  description:
    "Explore Seravia Lifesciences for thoughtfully selected skincare essentials. Discover skincare products designed to complement your everyday beauty and self-care routine.",
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: siteUrl,
    siteName: "Seravia Lifesciences",
    title: "Seravia Lifesciences | Discover Thoughtful Skincare Essentials",
    description:
      "Thoughtfully selected skincare essentials designed to complement your everyday beauty and self-care routine.",
    images: [
      {
        url: "/brand/seravia-logo.png",
        width: 1200,
        height: 630,
        alt: "Seravia Lifesciences",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Seravia Lifesciences | Discover Thoughtful Skincare Essentials",
    description:
      "Thoughtfully selected skincare essentials for everyday beauty and self-care.",
    images: ["/brand/seravia-logo.png"],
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
