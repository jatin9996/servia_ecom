import type { Metadata } from "next";
import Link from "next/link";
import { store } from "@/lib/store";
import { readSession } from "@/lib/auth";
import { CheckoutForm } from "@/components/checkout/checkout-form";
import { Logo } from "@/components/site/logo";

export const metadata: Metadata = { title: "Checkout" };

export default async function CheckoutPage() {
  const session = await readSession();
  const user = session ? store.users.find((item) => item.id === session.sub) : null;
  const address =
    user?.addresses.find((item) => item.isDefault) ?? user?.addresses[0] ?? null;

  return (
    <div className="min-h-[70vh]">
      <div className="border-b border-outline-variant bg-surface-lowest">
        <div className="mx-auto grid max-w-[1120px] grid-cols-3 items-center gap-gutter-md px-gutter-md py-gutter-md lg:px-page-margin">
          <div>
            <Link
              href="/cart"
              className="inline-flex items-center gap-gutter-xs font-label text-label-lg text-on-surface-variant transition-colors duration-state-change hover:text-primary"
            >
              <span className="material-symbols-outlined text-title-md" aria-hidden="true">
                arrow_back
              </span>
              Back to bag
            </Link>
          </div>
          <div className="flex justify-center">
            <Logo compact />
          </div>
          <div className="flex items-center justify-end gap-gutter-xs text-on-surface-variant">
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
