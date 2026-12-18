import { store } from "@/lib/store";
import { CouponForm, CouponToggle } from "@/components/admin/coupon-form";

export default async function CouponsPage() {
  const coupons = [...store.coupons].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">OFFERS</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">Coupons</h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Clinic referral and promo codes for the storefront checkout.
        </p>
      </div>
      <CouponForm />
      <div className="space-y-2.5">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <p className="font-mono text-mono-md tracking-wide text-on-surface">{coupon.code}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                    coupon.active
                      ? "bg-primary text-primary-on"
                      : "bg-surface-container text-on-surface-variant"
                  }`}
                >
                  {coupon.active ? "Live" : "Paused"}
                </span>
              </div>
              <p className="mt-1 font-label text-label-sm text-on-surface-variant">
                {coupon.type === "PERCENT" ? `${coupon.value}%` : `₹${coupon.value}`} off · min order
                ₹{coupon.minOrder}
              </p>
            </div>
            <CouponToggle id={coupon.id} active={coupon.active} />
          </div>
        ))}
      </div>
    </div>
  );
}
