import type { Metadata } from "next";
import {
  Commissioner,
  Newsreader,
  Spline_Sans_Mono,
  Syne,
} from "next/font/google";
import { AuthProvider } from "@/components/auth/auth-context";
import { CartProvider } from "@/components/cart/cart-context";
import { WishlistProvider } from "@/components/product/wishlist-context";
import { ToastProvider } from "@/components/site/toast-context";
import "./globals.css";

const display = Syne({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
  display: "swap",
});

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const sans = Commissioner({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
  display: "swap",
});

const mono = Spline_Sans_Mono({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Seravia — Doctor-Developed Clinical Skincare",
    template: "%s · Seravia",
  },
  description:
    "Seravia Lifesciences is doctor-owned clinical skincare formulated for Indian skin and climate. Named actives, stated concentrations, and routines for pigmentation, acne, tanning and barrier stress.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@24,400,0,0&display=block"
          rel="stylesheet"
        />
      </head>
      <body
        className={`${display.variable} ${serif.variable} ${sans.variable} ${mono.variable} font-sans antialiased`}
      >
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
