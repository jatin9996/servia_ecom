"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { STATES } from "@/lib/catalog";
import { inr, quote, type CouponRule } from "@/lib/pricing";
import { useAuth } from "@/components/auth/auth-context";
import { useCart } from "@/components/cart/cart-context";
import { useStoreSettings } from "@/components/site/store-settings-context";
import { ProductMedia } from "@/components/product/product-media";
import { trackEvent } from "@/lib/analytics";
import { openRazorpayCheckout } from "@/lib/razorpay-checkout";

type Address = {
  fullName: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
};


export function CheckoutForm({ saved }: { saved: Address | null }) {
  const { items, subtotal, clear, ready } = useCart();
  const settings = useStoreSettings();
  const { user, refresh } = useAuth();
  const router = useRouter();
  const [coupon, setCoupon] = useState<CouponRule | null>(null);
  const [couponInput, setCouponInput] = useState("");
  const [couponNote, setCouponNote] = useState("");
  const [couponOk, setCouponOk] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [method, setMethod] = useState<"ONLINE" | "COD">("ONLINE");
  const [pincode, setPincode] = useState(saved?.pincode ?? "");
  const [service, setService] = useState<{
    serviceable: boolean;
    courier: string;
    etaDays: string;
    freight: number;
  } | null>(null);
  const [serviceState, setServiceState] = useState<"idle" | "loading" | "error">("idle");
  const [error, setError] = useState("");
  const idempotencyKey = useRef<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const assessmentKey = useRef("");
  const [formTick, setFormTick] = useState(0);
  const [pending, setPending] = useState(false);
  const [demo, setDemo] = useState<{
    orderNumber: string;
    total: number;
    email: string;
    accessToken?: string;
  } | null>(null);
  const [payTab, setPayTab] = useState<"UPI" | "Card" | "Netbanking" | "Wallet">("UPI");
  const [payMode, setPayMode] = useState<"simulated" | "test" | "live">("simulated");

  useEffect(() => {
    if (!demo) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        idempotencyKey.current = null;
        setDemo(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [demo]);

  useEffect(() => {
    const pin = pincode.trim();
    if (!/^\d{6}$/.test(pin) || items.length === 0) {
      setService(null);
      setServiceState("idle");
      return;
    }
    setServiceState("loading");
    let cancelled = false;
    const productItems = items.filter((item) => !item.isBundle && !item.bundleId);
    const serviceItemsParam = productItems.map((item) => `${item.productId}:${item.qty}`).join(",");
    const handle = window.setTimeout(() => {
      if (!serviceItemsParam) {
        setService({ serviceable: true, courier: "Standard Courier", etaDays: "3-5 days", freight: 0 });
        setServiceState("idle");
        return;
      }
      void fetch(
        `/api/shipping/serviceability?pincode=${encodeURIComponent(pin)}&cod=${method === "COD" ? "true" : "false"}&declaredValue=${encodeURIComponent(String(subtotal))}&items=${encodeURIComponent(serviceItemsParam)}`,
      )
        .then(async (response) => {
          if (cancelled) return;
          const data = (await response.json()) as {
            error?: string;
            serviceable?: boolean;
            courier?: string;
            etaDays?: string;
            freight?: number;
          };
          if (!response.ok || typeof data.serviceable !== "boolean") {
            setService(null);
            setServiceState("error");
            return;
          }
          setService({
            serviceable: data.serviceable,
            courier: data.courier ?? "",
            etaDays: data.etaDays ?? "",
            freight: data.freight ?? 0,
          });
          setServiceState("idle");
        })
        .catch(() => {
          if (cancelled) return;
          setService(null);
          setServiceState("error");
        });
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(handle);
    };
  }, [pincode, method, subtotal, items]);

  useEffect(() => {
    const form = formRef.current;
    if (!form || items.length === 0) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const data = new FormData(form);
      const email = String(data.get("email") ?? "").trim();
      const address = {
        fullName: String(data.get("fullName") ?? "").trim(),
        phone: String(data.get("phone") ?? "").trim(),
        line1: String(data.get("line1") ?? "").trim(),
        line2: String(data.get("line2") ?? "").trim(),
        city: String(data.get("city") ?? "").trim(),
        state: String(data.get("state") ?? "").trim(),
        pincode: String(data.get("pincode") ?? pincode).trim(),
      };
      if (
        !email ||
        address.fullName.length < 2 ||
        !/^[6-9]\d{9}$/.test(address.phone) ||
        address.line1.length < 4 ||
        address.city.length < 2 ||
        address.state.length < 2 ||
        !/^\d{6}$/.test(address.pincode)
      ) {
        return;
      }
      const key = JSON.stringify({
        items: items.map((item) => [item.productId, item.qty]),
        email,
        address,
        coupon: coupon?.code ?? "",
        points: usePoints ? user?.points ?? 0 : 0,
      });
      if (assessmentKey.current === key) return;
      assessmentKey.current = key;
      const rtoItems = items.filter((item) => !item.isBundle && !item.bundleId);
      if (!rtoItems.length) return;
      void fetch("/api/checkout/rto-assessment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: rtoItems.map((item) => ({ productId: item.productId, qty: item.qty })),
          email,
          address,
          couponCode: coupon?.code,
          pointsToUse: usePoints ? user?.points ?? 0 : 0,
          source: window.location.search.slice(0, 255),
        }),
      }).catch(() => {
        if (!cancelled) assessmentKey.current = "";
      });
    }, 400);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [items, coupon, usePoints, user?.points, pincode, formTick]);

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/payments/mode")
      .then(async (response) => {
        if (!response.ok || cancelled) return;
        const data = (await response.json()) as { mode?: string };
        if (data.mode === "test" || data.mode === "live" || data.mode === "simulated") {
          setPayMode(data.mode);
        }
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  const priced = useMemo(
    () =>
      quote({
        subtotal,
        coupon,
        pointsRequested: usePoints ? user?.points ?? 0 : 0,
        pointsAvailable: user?.points ?? 0,
        freeShippingAt: settings?.effectiveFreeShippingThreshold,
        shippingFee: settings?.effectiveFlatShippingFee,
      }),
    [subtotal, coupon, usePoints, user?.points, settings?.effectiveFreeShippingThreshold, settings?.effectiveFlatShippingFee]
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
    if (!idempotencyKey.current) idempotencyKey.current = crypto.randomUUID();
    trackEvent("begin_checkout", { total: priced.total, itemCount: items.length });
    const form = new FormData(event.currentTarget);
    const productItems = items.filter((item) => !item.isBundle && !item.bundleId);
    const response = await fetch("/api/checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        items: productItems.map((item) => ({
          productId: item.productId,
          ...(item.variantId ? { variantId: item.variantId } : {}),
          qty: item.qty,
        })),
        bundles: items
          .filter((item) => item.isBundle || item.bundleId)
          .map((item) => ({
            bundleId: item.bundleId ?? item.productId.replace(/^bundle:/, ""),
            qty: item.qty,
          })),
        email: form.get("email"),
        note: form.get("note"),
        couponCode: coupon?.code,
        pointsToUse: usePoints ? user?.points ?? 0 : 0,
        paymentMethod: method,
        idempotencyKey: idempotencyKey.current,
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
      accessToken?: string;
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
      const checkoutEmail = String(form.get("email") ?? "");
      const access = data.accessToken
        ? `token=${encodeURIComponent(data.accessToken)}`
        : `email=${encodeURIComponent(checkoutEmail)}`;
      router.push(`/order/${data.orderNumber}?${access}`);
      return;
    }

    if (data.mode === "razorpay" && data.razorpayOrderId && data.key && data.amount) {
      const checkoutEmail = String(form.get("email") ?? "");
      setPending(true);
      try {
        const payload = await openRazorpayCheckout({
          key: data.key,
          amount: data.amount,
          currency: data.currency ?? "INR",
          orderId: data.razorpayOrderId,
          orderNumber: data.orderNumber,
          name: String(form.get("fullName") ?? ""),
          email: checkoutEmail,
          contact: String(form.get("phone") ?? ""),
        });
        if (!payload) {
          setError("Payment was cancelled. You can retry from the order page.");
          const access = data.accessToken
            ? `token=${encodeURIComponent(data.accessToken)}`
            : `email=${encodeURIComponent(checkoutEmail)}`;
          router.push(`/order/${data.orderNumber}?${access}`);
          return;
        }
        const verify = await fetch("/api/payments/verify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ orderNumber: data.orderNumber, ...payload }),
        });
        if (!verify.ok) {
          setError(
            "Payment reached Razorpay but could not be confirmed. Keep the payment id and contact our support team via the Contact page."
          );
          return;
        }
        trackEvent("purchase", {
          orderNumber: data.orderNumber,
          total: data.total ?? priced.total,
          method: "RAZORPAY",
        });
        idempotencyKey.current = null;
        clear();
        await refresh();
        const access = data.accessToken
          ? `token=${encodeURIComponent(data.accessToken)}`
          : `email=${encodeURIComponent(checkoutEmail)}`;
        router.push(`/order/${data.orderNumber}?${access}`);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Razorpay checkout could not open. Refresh and try again.",
        );
      } finally {
        setPending(false);
      }
      return;
    }

    if (data.mode === "razorpay") {
      setError("Razorpay checkout could not start. Refresh and try again.");
      return;
    }

    setDemo({
      orderNumber: data.orderNumber,
      total: data.total ?? priced.total,
      email: String(form.get("email") ?? ""),
      accessToken: data.accessToken,
    });
  }

  async function confirmDemo() {
    if (!demo) return;
    setPending(true);
    const response = await fetch("/api/payments/simulate-capture", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber: demo.orderNumber }),
    });
    setPending(false);
    if (!response.ok) {
      const data = (await response.json()) as { error?: string };
      setError(
        data.error ?? "Your payment couldn't be completed. Please try again.",
      );
      return;
    }
    trackEvent("purchase", { orderNumber: demo.orderNumber, total: demo.total, method: "DEMO" });
    idempotencyKey.current = null;
    clear();
    await refresh();
    const access = demo.accessToken
      ? `token=${encodeURIComponent(demo.accessToken)}`
      : `email=${encodeURIComponent(demo.email)}`;
    router.push(`/order/${demo.orderNumber}?${access}`);
  }

  if (!ready) {
    return (
      <p className="font-body text-body-md text-on-surface-variant">
        Preparing your Seravia experience…
      </p>
    );
  }
  if (items.length === 0) {
    return (
      <div className="rounded-xl border border-outline-variant bg-surface-lowest p-8">
        <p className="font-headline text-headline-md text-on-surface">
          Your cart deserves something special.
        </p>
        <p className="mt-2 font-body text-body-md text-on-surface-variant">
          Explore our collection before checking out.
        </p>
        <Link href="/shop" className="btn mt-5">
          Explore all products →
        </Link>
      </div>
    );
  }

  const validPin = /^\d{6}$/.test(pincode.trim());

  return (
    <>
      <form
        ref={formRef}
        onSubmit={place}
        onInput={() => setFormTick((tick) => tick + 1)}
        className="grid grid-cols-1 items-start gap-gutter-xl lg:grid-cols-12"
      >
        <div className="flex flex-col gap-gutter-lg lg:col-span-7">
          {/* Step 1: Delivery */}
          <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">
                1. Contact &amp; Shipping Address
              </h2>
              <span className="font-mono text-mono-sm text-secondary">INDIA DISPATCH</span>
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
                {serviceState === "loading" ? (
                  <p className="pb-2.5 font-label text-label-sm text-on-surface-variant">
                    Checking {pincode}…
                  </p>
                ) : service?.serviceable ? (
                  <p className="rounded-md border border-outline-variant bg-surface-low px-3 py-2.5 font-label text-label-sm text-success">
                    {service.courier} · {service.etaDays} days · courier estimate {inr(service.freight)}. Checkout still charges the store shipping fee.
                  </p>
                ) : validPin && service && !service.serviceable ? (
                  <p className="rounded-md border border-error/30 bg-error/5 px-3 py-2.5 font-label text-label-sm text-error">
                    This pincode is not serviceable yet.
                  </p>
                ) : serviceState === "error" ? (
                  <p className="pb-2.5 font-label text-label-sm text-error">
                    Could not check this pincode.
                  </p>
                ) : (
                  <p className="pb-2.5 font-label text-label-sm text-on-surface-variant">
                    Enter a 6-digit pincode to check courier, ETA, and freight
                  </p>
                )}
              </div>
              <div className="sm:col-span-2">
                <label className="label">Delivery note (optional)</label>
                <input name="note" className="field" placeholder="Leave with security, call before delivery, etc." />
              </div>
            </div>
          </div>

          {/* Step 2: Payment */}
          <div className="flex flex-col gap-gutter-md rounded-xl border border-outline-variant bg-surface-lowest p-4 sm:p-gutter-xl">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-gutter-sm">
              <h2 className="font-title text-title-lg text-on-surface">2. Payment Method</h2>
              <span className="font-mono text-mono-sm text-secondary">RAZORPAY · COD</span>
            </div>

            <div className="grid gap-gutter-sm">
              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-lg border p-gutter-md transition-colors duration-state-change ${
                  method === "ONLINE"
                    ? "border-2 border-primary bg-surface-low"
                    : "border-outline-variant bg-surface-lowest hover:border-primary/40"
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
                    <span className="font-title text-title-md text-on-surface">
                      UPI, cards, netbanking, wallets
                    </span>
                    <span className="rounded-full bg-surface-container px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-primary">
                      Instant confirmation
                    </span>
                  </div>
                  <span className="mt-1 block font-body text-body-md text-on-surface-variant">
                    {payMode === "test"
                      ? "Razorpay review checkout. No real charge will be made."
                      : payMode === "live"
                        ? "Pay securely with Razorpay using UPI, cards, netbanking, or wallets."
                        : "Internal review payment confirmation. No real charge will be made."}
                  </span>
                </div>
              </label>

              <label
                className={`flex cursor-pointer items-start gap-3.5 rounded-lg border p-gutter-md transition-colors duration-state-change ${
                  method === "COD"
                    ? "border-2 border-primary bg-surface-low"
                    : "border-outline-variant bg-surface-lowest hover:border-primary/40"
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
                    <span className="font-title text-title-md text-on-surface">Cash on delivery</span>
                    <span className="rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                      No COD fee
                    </span>
                  </div>
                  <span className="mt-1 block font-body text-body-md text-on-surface-variant">
                    Pay via cash or UPI to the courier when your parcel arrives.
                  </span>
                </div>
              </label>
            </div>

            {error ? (
              <p className="mt-4 rounded-md border border-error/30 bg-error/5 px-3.5 py-2.5 font-body text-body-md text-error">
                {error}
              </p>
            ) : null}

            <button className="btn mt-2 w-full py-3.5" disabled={pending}>
              {pending
                ? method === "COD"
                  ? "Placing order…"
                  : "Confirming payment…"
                : method === "COD"
                  ? `Place COD order · ${inr(priced.total)}`
                  : `Continue to pay · ${inr(priced.total)}`}
            </button>
          </div>
        </div>

        {/* Sticky Order Summary */}
        <aside className="h-fit rounded-xl border border-outline-variant bg-surface-low p-4 sm:p-gutter-xl lg:sticky lg:top-36 lg:col-span-5">
          <h2 className="font-title text-title-lg text-on-surface">Order summary</h2>
          <ul className="mt-4 divide-y divide-outline-variant border-y border-outline-variant">
            {items.map((item) => (
              <li key={item.variantId ? `${item.productId}::${item.variantId}` : item.productId} className="flex items-center gap-3 py-3">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-md bg-surface-container">
                  <ProductMedia
                    src={item.imageUrl}
                    alt={item.name}
                    accent={item.accent}
                    mark={item.mark}
                    category={item.category}
                    fallbackSize={36}
                    sizes="48px"
                    paddingClassName="p-1"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-title text-title-md text-on-surface">{item.name}</p>
                  <p className="font-mono text-mono-sm text-on-surface-variant">
                    Qty {item.qty}{item.variantName ? ` · ${item.variantName}` : ""} · {item.size}
                  </p>
                </div>
                <span className="font-mono text-mono-md tabular-nums text-on-surface">
                  {inr(item.price * item.qty)}
                </span>
              </li>
            ))}
          </ul>

          {/* Manual promo code entry */}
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
            {couponNote ? (
              <p
                className={`mt-2 font-label text-label-sm ${
                  couponOk ? "text-success" : "text-error"
                }`}
              >
                {couponNote}
              </p>
            ) : null}
          </div>

          {user ? (
            user.points > 0 ? (
              <label className="mt-5 flex cursor-pointer items-center gap-2.5 rounded-lg border border-outline-variant bg-surface-lowest p-3 font-label text-label-sm text-on-surface">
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
              <p className="mt-4 font-label text-label-sm text-on-surface-variant">
                You&apos;ll start earning Seravia Points (1 point = ₹1) with this order.
              </p>
            )
          ) : (
            <p className="mt-4 font-label text-label-sm text-on-surface-variant">
              <Link href="/login?next=/checkout" className="font-medium text-primary underline">
                Sign in
              </Link>{" "}
              to earn &amp; spend Seravia Points (1 point = ₹1).
            </p>
          )}

          <dl className="mt-5 space-y-2 border-t border-outline-variant pt-4 font-body text-body-md">
            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Subtotal</dt>
              <dd className="font-mono text-mono-md tabular-nums">{inr(subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Promo discount</dt>
              <dd
                className={
                  priced.discount
                    ? "font-mono text-mono-md tabular-nums text-promo"
                    : "text-on-surface-variant"
                }
              >
                {priced.discount ? `−${inr(priced.discount)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Seravia Points</dt>
              <dd
                className={
                  priced.pointsUsed
                    ? "font-mono text-mono-md tabular-nums text-primary"
                    : "text-on-surface-variant"
                }
              >
                {priced.pointsUsed ? `−${inr(priced.pointsUsed)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-on-surface-variant">Shipping</dt>
              <dd className="font-mono text-mono-md tabular-nums">
                {priced.shipping ? inr(priced.shipping) : "FREE"}
              </dd>
            </div>
            <div className="flex justify-between font-label text-label-sm text-on-surface-variant">
              <dt>GST included (18%)</dt>
              <dd className="font-mono text-mono-sm tabular-nums">{inr(priced.gst)}</dd>
            </div>
            <div className="flex justify-between border-t border-outline-variant pt-3 font-title text-title-md text-on-surface">
              <dt>Total payable</dt>
              <dd className="font-mono text-headline-md tabular-nums">{inr(priced.total)}</dd>
            </div>
          </dl>

          <p className="mt-3 rounded-md border border-outline-variant bg-surface-lowest px-3 py-2 font-label text-label-sm text-on-surface-variant">
            You&apos;ll earn <strong className="text-primary">{priced.pointsEarned} Seravia Points</strong>{" "}
            on this order{user ? "." : " when signed in."}
          </p>
        </aside>
      </form>

      {demo && typeof document !== "undefined"
        ? createPortal(
            <div
              className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-on-surface/50 px-4 py-4 backdrop-blur-[1px]"
              onClick={() => {
                idempotencyKey.current = null;
                setDemo(null);
              }}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-labelledby="seravia-pay-modal-title"
                className="relative my-auto max-h-[calc(100dvh-2rem)] w-full max-w-md overflow-y-auto rounded-xl border border-outline-variant bg-surface-lowest p-5 shadow-sheet sm:p-6"
                onClick={(event) => event.stopPropagation()}
              >
                <button
                  type="button"
                  aria-label="Close payment dialog"
                  className="absolute right-3.5 top-3.5 grid h-8 w-8 place-items-center rounded-full border border-outline-variant bg-surface-lowest text-on-surface-variant hover:text-on-surface"
                  onClick={() => {
                    idempotencyKey.current = null;
                    setDemo(null);
                  }}
                >
                  <span className="material-symbols-outlined !text-[18px]" aria-hidden="true">close</span>
                </button>
                <p className="pr-8 font-mono text-mono-sm text-secondary">Seravia Pay · Review Only</p>
                <h3 id="seravia-pay-modal-title" className="mt-1.5 font-headline text-headline-md text-on-surface">
                  Pay {inr(demo.total)}
                </h3>
                <p className="mt-2 font-body text-body-md text-on-surface-variant">
                  This is a review confirmation step. No real bank charge or commercial payment is processed.
                </p>
                <div className="mt-4 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
                  {(["UPI", "Card", "Netbanking", "Wallet"] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      onClick={() => setPayTab(tab)}
                      className={`rounded-md border px-3 py-1.5 font-label text-label-sm transition-colors duration-state-change ${
                        payTab === tab
                          ? "border-primary bg-primary text-primary-on"
                          : "border-outline-variant bg-surface-low text-on-surface hover:border-primary"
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
                    <select className="field" defaultValue="Seravia review wallet">
                      <option>Seravia review wallet</option>
                    </select>
                  ) : null}
                </div>
                <button type="button" className="btn mt-5 w-full" disabled={pending} onClick={() => void confirmDemo()}>
                  {pending ? "Confirming…" : `Pay ${inr(demo.total)}`}
                </button>
                <button
                  type="button"
                  className="mt-3 w-full font-label text-label-sm text-on-surface-variant transition-colors duration-state-change hover:text-on-surface"
                  onClick={() => {
                    idempotencyKey.current = null;
                    setDemo(null);
                  }}
                >
                  Close and pay later from the order page
                </button>
              </div>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
