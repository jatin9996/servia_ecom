"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { STATES } from "@/lib/catalog";
import { inr, quote, type CouponRule } from "@/lib/pricing";
import { useAuth } from "@/components/auth/auth-context";
import { useCart } from "@/components/cart/cart-context";
import { Bottle } from "@/components/product/bottle";
import { trackEvent } from "@/lib/analytics";

type Address = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

const promoSuggestions = [
  { code: "WELCOME10", label: "10% off ₹499+" },
  { code: "CLINIC200", label: "₹200 off ₹999+" },
  { code: "SPF50", label: "₹50 off ₹549+" },
];

export function CheckoutForm({ saved }: { saved: Address | null }) {
  const { items, subtotal, clear, ready } = useCart();
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [coupon, setCoupon] = useState<CouponRule | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponNote, setCouponNote] = useState("");
  const [couponOk, setCouponOk] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [method, setMethod] = useState<"ONLINE" | "COD">("ONLINE");
  const [pincode, setPincode] = useState(saved?.pincode ?? "");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [demo, setDemo] = useState<{ orderNumber: string; total: number } | null>(null);
  const [payTab, setPayTab] = useState<"UPI" | "Card" | "Netbanking" | "Wallet">("UPI");

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    document.body.appendChild(script);
  }, []);

  const priced = useMemo(
    () =>
      quote({
        subtotal,
        coupon,
        pointsRequested: usePoints ? user?.points ?? 0 : 0,
        pointsAvailable: user?.points ?? 0,
      }),
    [subtotal, coupon, usePoints, user?.points]
  );

  async function applyCoupon(codeOverride?: string) {
    const codeToTry = (codeOverride ?? couponInput).trim();
    if (!codeToTry) return;
    if (codeOverride) setCouponInput(codeOverride);
    setCouponNote("");
    setCouponOk(false);

    const response = await fetch("/api/coupons/validate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code: codeToTry, subtotal }),
    });
    const data = (await response.json()) as { error?: string; coupon?: CouponRule };
    if (!response.ok || !data.coupon) {
      setCoupon(null);
      setCouponNote(data.error ?? "Code not applied.");
      return;
    }
    setCoupon(data.coupon);
    setCouponOk(true);
    setCouponNote(`${data.coupon.code} applied.`);
  }

  async function place(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPending(true);
    trackEvent("begin_checkout", { total: priced.total, itemCount: items.length });
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: items.map((item) => ({ productId: item.productId, qty: item.qty })),
        email: form.get("email"),
        note: form.get("note"),
        couponCode: coupon?.code,
        pointsToUse: usePoints ? user?.points ?? 0 : 0,
        paymentMethod: method,
        address: {
          fullName: form.get("fullName"),
          phone: form.get("phone"),
          line1: form.get("line1"),
          line2: form.get("line2"),
          city: form.get("city"),
          state: form.get("state"),
          pincode: form.get("pincode"),
        },
      }),
    });
    const data = (await response.json()) as {
      error?: string;
      mode?: string;
      orderNumber?: string;
      key?: string;
      amount?: number;
      currency?: string;
      razorpayOrderId?: string | null;
      total?: number;
    };
    setPending(false);
    if (!response.ok || !data.orderNumber) {
      setError(data.error ?? "Checkout could not start.");
      return;
    }

    if (data.mode === "cod") {
      trackEvent("purchase", { orderNumber: data.orderNumber, total: priced.total, method: "COD" });
      clear();
      await refresh();
      router.push(`/order/${data.orderNumber}`);
      return;
    }

    if (data.mode === "razorpay" && data.razorpayOrderId && window.Razorpay) {
      const checkout = new window.Razorpay({
        key: data.key,
        amount: data.amount,
        currency: data.currency,
        name: "Seravia",
        description: `Order ${data.orderNumber}`,
        order_id: data.razorpayOrderId,
        prefill: {
          name: String(form.get("fullName") ?? ""),
          email: String(form.get("email") ?? ""),
          contact: String(form.get("phone") ?? ""),
        },
        theme: { color: "#1B3F73" },
        handler: async (payload: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          const verify = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderNumber: data.orderNumber, ...payload }),
          });
          if (!verify.ok) {
            setError(
              "Payment reached Razorpay but could not be confirmed. Keep the payment id and contact care@seravia.life."
            );
            return;
          }
          clear();
          await refresh();
          router.push(`/order/${data.orderNumber}`);
        },
      });
      checkout.open();
      return;
    }

    setDemo({ orderNumber: data.orderNumber, total: data.total ?? priced.total });
  }

  async function confirmDemo() {
    if (!demo) return;
    setPending(true);
    const response = await fetch("/api/payments/demo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber: demo.orderNumber }),
    });
    setPending(false);
    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(data.error ?? "Sandbox payment failed.");
      return;
    }
    trackEvent("purchase", { orderNumber: demo.orderNumber, total: demo.total, method: "DEMO" });
    clear();
    await refresh();
    router.push(`/order/${demo.orderNumber}`);
  }

  if (!ready) return <p className="text-sm text-stone">Preparing checkout…</p>;
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-line bg-ivory p-8">
        <p className="font-serif text-3xl text-ink">Your bag is empty.</p>
        <p className="mt-2 text-sm text-stone">Add a formula before checking out.</p>
        <Link href="/shop" className="btn mt-5">
          Shop formulas →
        </Link>
      </div>
    );
  }

  const validPin = /^\d{6}$/.test(pincode.trim());

  return (
    <>
      <form onSubmit={place} className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr] lg:items-start">
        <div className="space-y-6">
          {/* Step 1: Delivery */}
          <div className="rounded-xl border border-line bg-paper p-6">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-sage text-xs font-semibold text-ivory">
                1
              </span>
              <div>
                <h2 className="font-serif text-2xl text-ink">Contact & delivery</h2>
                <p className="text-xs text-stone">Dispatch within 24 working hours across India</p>
              </div>
            </div>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Email for order updates</label>
                <input name="email" type="email" required defaultValue={user?.email ?? ""} className="field" />
              </div>
              <div>
                <label className="label">Full name</label>
                <input name="fullName" required defaultValue={saved?.fullName ?? user?.name ?? ""} className="field" />
              </div>
              <div>
                <label className="label">10-digit mobile number</label>
                <input name="phone" required defaultValue={saved?.phone ?? ""} className="field" inputMode="numeric" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address line 1</label>
                <input name="line1" required defaultValue={saved?.line1 ?? ""} className="field" placeholder="House / flat, street, area" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Address line 2 (optional)</label>
                <input name="line2" defaultValue={saved?.line2 ?? ""} className="field" placeholder="Apartment, landmark" />
              </div>
              <div>
                <label className="label">City</label>
                <input name="city" required defaultValue={saved?.city ?? ""} className="field" />
              </div>
              <div>
                <label className="label">State</label>
                <select name="state" defaultValue={saved?.state ?? "Karnataka"} className="field">
                  {STATES.map((state) => (
                    <option key={state}>{state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Pincode</label>
                <input
                  name="pincode"
                  required
                  value={pincode}
                  onChange={(event) => setPincode(event.target.value)}
                  className="field"
                  placeholder="6-digit pincode"
                  inputMode="numeric"
                />
              </div>
              <div className="flex items-end">
                {validPin ? (
                  <p className="rounded-md bg-sand px-3 py-2.5 text-xs font-medium text-sage">
                    ✓ Express delivery to {pincode} in 3–5 working days
                  </p>
                ) : (
                  <p className="pb-2.5 text-xs text-stone">Enter 6-digit pincode to check delivery speed</p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="label">Delivery note (optional)</label>
                <input name="note" className="field" placeholder="Leave with security, call before delivery, etc." />
              </div>
            </div>
          </div>

          {/* Step 2: Payment */}
          <div className="rounded-xl border border-line bg-paper p-6">
            <div className="flex items-center gap-3 border-b border-line pb-4">
              <span className="grid h-7 w-7 place-items-center rounded-full bg-sage text-xs font-semibold text-ivory">
                2
              </span>
              <div>
                <h2 className="font-serif text-2xl text-ink">Payment method</h2>
                <p className="text-xs text-stone">Encrypted checkout · Zero extra COD fee</p>
              </div>
            </div>

            <div className="mt-5 grid gap-3">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition ${
                  method === "ONLINE"
                    ? "border-clay bg-ivory"
                    : "border-line bg-paper hover:border-ink/40"
                }`}
              >
                <input
                  type="radio"
                  name="pay"
                  className="mt-1"
                  checked={method === "ONLINE"}
                  onChange={() => setMethod("ONLINE")}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">UPI, cards, netbanking, wallets</span>
                    <span className="rounded-full bg-sand px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-clay">
                      Instant confirmation
                    </span>
                  </div>
                  <span className="mt-1 block text-xs text-stone">
                    Seravia Pay — Razorpay when live keys are set, or local sandbox checkout.
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-xl border p-4 transition ${
                  method === "COD"
                    ? "border-clay bg-ivory"
                    : "border-line bg-paper hover:border-ink/40"
                }`}
              >
                <input
                  type="radio"
                  name="pay"
                  className="mt-1"
                  checked={method === "COD"}
                  onChange={() => setMethod("COD")}
                />
                <div className="flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">Cash on delivery</span>
                    <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-stone">
                      No COD fee
                    </span>
                  </div>
                  <span className="mt-1 block text-xs text-stone">
                    Pay via cash or UPI to the courier when your parcel arrives.
                  </span>
                </div>
              </label>
            </div>

            {error ? (
              <p className="mt-4 rounded-md border border-clay/30 bg-sand px-3.5 py-2.5 text-sm text-clay">
                {error}
              </p>
            ) : null}

            <button className="btn mt-5 w-full py-3.5" disabled={pending}>
              {pending
                ? "Placing order…"
                : method === "COD"
                  ? `Place COD order · ${inr(priced.total)}`
                  : `Continue to pay · ${inr(priced.total)}`}
            </button>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="h-fit rounded-xl border border-line bg-ivory p-6 lg:sticky lg:top-28">
          <h2 className="font-serif text-2xl text-ink">Order summary</h2>
          <ul className="mt-4 divide-y divide-line border-y border-line">
            {items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3 py-3 text-sm">
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-md bg-sand">
                  <Bottle accent={item.accent} mark={item.mark} size={40} category={item.category} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-ink">{item.name}</p>
                  <p className="text-xs text-stone">
                    Qty {item.qty} · {item.size}
                  </p>
                </div>
                <span className="font-medium text-ink">{inr(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>

          {/* Coupon input + clickable suggestions */}
          <div className="mt-5">
            <label className="label">Promo code</label>
            <div className="flex gap-2">
              <input
                value={couponInput}
                onChange={(event) => setCouponInput(event.target.value)}
                placeholder="Enter code"
                className="field"
              />
              <button type="button" className="btn-line shrink-0" onClick={() => void applyCoupon()}>
                Apply
              </button>
            </div>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {promoSuggestions.map((promo) => (
                <button
                  key={promo.code}
                  type="button"
                  onClick={() => void applyCoupon(promo.code)}
                  className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                    coupon?.code === promo.code
                      ? "border-clay bg-clay font-medium text-ivory"
                      : "border-line bg-paper text-ink hover:border-clay"
                  }`}
                >
                  {promo.code} · <span className="opacity-75">{promo.label}</span>
                </button>
              ))}
            </div>
            {couponNote ? (
              <p className={`mt-2 text-xs font-medium ${couponOk ? "text-moss" : "text-clay"}`}>
                {couponNote}
              </p>
            ) : null}
          </div>

          {user && user.points > 0 ? (
            <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-lg border border-line bg-paper p-3 text-xs text-ink">
              <input
                type="checkbox"
                checked={usePoints}
                onChange={(event) => setUsePoints(event.target.checked)}
              />
              <span>
                Redeem <strong>{user.points} Seravia Points</strong> (up to 30% of order)
              </span>
            </label>
          ) : (
            <p className="mt-4 text-xs text-stone">
              <Link href="/login?next=/checkout" className="font-medium text-clay underline">
                Sign in
              </Link>{" "}
              to earn & spend Seravia Points (1 point = ₹1).
            </p>
          )}

          <dl className="mt-5 space-y-2 border-t border-line pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-stone">Subtotal</dt>
              <dd className="font-medium">{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone">Promo discount</dt>
              <dd className={priced.discount ? "font-medium text-clay" : "text-stone"}>
                {priced.discount ? `−${inr(priced.discount)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone">Seravia Points</dt>
              <dd className={priced.pointsUsed ? "font-medium text-clay" : "text-stone"}>
                {priced.pointsUsed ? `−${inr(priced.pointsUsed)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-stone">Shipping</dt>
              <dd>{priced.shipping ? inr(priced.shipping) : "Free"}</dd>
            </div>
            <div className="flex justify-between text-xs text-stone">
              <dt>GST included (18%)</dt>
              <dd>{inr(priced.gst)}</dd>
            </div>
            <div className="flex justify-between border-t border-line pt-3 text-base font-semibold text-ink">
              <dt>Total payable</dt>
              <dd>{inr(priced.total)}</dd>
            </div>
          </dl>

          <p className="mt-3 rounded-md bg-sand px-3 py-2 text-xs text-sage">
            You&apos;ll earn <strong>{priced.pointsEarned} Seravia Points</strong> on this order when signed in.
          </p>
        </aside>
      </form>

      {demo ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-ink/50 px-4 backdrop-blur-[1px]">
          <div className="w-full max-w-md rounded-2xl border border-line bg-paper p-6 shadow-sheet">
            <p className="eyebrow text-clay">Seravia Pay · Sandbox</p>
            <h3 className="mt-2 font-serif text-3xl text-ink">Pay {inr(demo.total)}</h3>
            <p className="mt-2 text-sm text-stone">
              No real charge. Add Razorpay keys to accept live UPI, cards, netbanking, and wallets.
            </p>
            <div className="mt-4 flex gap-2 text-xs">
              {(["UPI", "Card", "Netbanking", "Wallet"] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPayTab(tab)}
                  className={`rounded-md border px-3 py-1.5 font-medium transition ${
                    payTab === tab
                      ? "border-ink bg-ink text-ivory"
                      : "border-line bg-ivory text-ink hover:border-ink"
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>
            <div className="mt-4">
              {payTab === "UPI" ? <input className="field" defaultValue="success@upi" aria-label="UPI id" /> : null}
              {payTab === "Card" ? (
                <div className="space-y-2">
                  <input className="field" defaultValue="4111 1111 1111 1111" aria-label="Card number" />
                  <div className="grid grid-cols-2 gap-2">
                    <input className="field" defaultValue="12 / 30" aria-label="Expiry" />
                    <input className="field" defaultValue="123" aria-label="CVV" />
                  </div>
                </div>
              ) : null}
              {payTab === "Netbanking" ? (
                <select className="field" defaultValue="State Bank of India">
                  <option>State Bank of India</option>
                  <option>HDFC Bank</option>
                  <option>ICICI Bank</option>
                </select>
              ) : null}
              {payTab === "Wallet" ? (
                <select className="field" defaultValue="Seravia sandbox wallet">
                  <option>Seravia sandbox wallet</option>
                </select>
              ) : null}
            </div>
            <button type="button" className="btn mt-5 w-full" disabled={pending} onClick={() => void confirmDemo()}>
              {pending ? "Confirming…" : `Pay ${inr(demo.total)}`}
            </button>
            <button type="button" className="mt-3 w-full text-xs text-stone hover:text-ink" onClick={() => setDemo(null)}>
              Close and pay later from the order page
            </button>
          </div>
        </div>
      ) : null}
    </>
  );
}
