import type { Metadata } from "next";
import Link from "next/link";
import { readSession } from "@/lib/auth";
import { meProfile } from "@/server/data";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const session = await readSession();
  const profile = session ? await meProfile() : null;
  const addresses = profile?.addresses ?? [];
  const address = addresses.find((item) => item.isDefault) ?? addresses[0] ?? null;

  return (
    <div className="min-h-[70vh]">
      <div className="border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto flex max-w-[1120px] items-center justify-between gap-3 px-4 py-3 sm:gap-gutter-md sm:px-gutter-md sm:py-gutter-md lg:px-page-margin">
          <div className="min-w-0 flex-1">
            <Link
              href="/cart"
              className="inline-flex items-center gap-gutter-xs font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-primary sm:text-label-lg"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              <span className="hidden sm:inline">Back to bag</span>
              <span className="sm:hidden">Bag</span>
            </Link>
          </div>
          <div className="flex shrink-0 justify-center">
            <Logo compact />
          </div>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-gutter-xs text-on-surface-variant">
            <span className="material-symbols-outlined text-title-md text-primary" aria-hidden="true">
              lock
            </span>
            <span className="hidden font-label text-label-sm sm:inline">Encrypted Checkout</span>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-[1120px] px-gutter-md py-gutter-xl lg:px-page-margin">
        <div className="mb-gutter-lg">
          <span className="font-mono text-mono-sm text-secondary">SECURE CHECKOUT</span>
          <h1 className="mt-1 font-headline text-headline-md text-on-surface">
            Delivery and payment
          </h1>
        </div>
        <CheckoutForm
          saved={
            address
              ? {
                  fullName: address.fullName,
                  phone: address.phone,
                  line1: address.line1,
                  line2: address.line2,
                  city: address.city,
                  state: address.state,
                  pincode: address.pincode,
                }
              : null
          }
        />
      </div>
    </div>
  );
}
