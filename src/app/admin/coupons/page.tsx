import { CouponForm, CouponToggle } from "@/components/admin/coupon-form";
import { adminCoupons } from "@/server/data";

export default async function CouponsPage() {
  const coupons = await adminCoupons();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">COUPONS</span>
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
                {coupon.maxDiscount ? ` · cap ₹${coupon.maxDiscount}` : ""}
                {coupon.maxUses ? ` · ${coupon.usedCount ?? 0}/${coupon.maxUses} uses` : ""}
                {coupon.expiresAt ? ` · until ${coupon.expiresAt.toLocaleDateString("en-IN")}` : ""}
              </p>
            </div>
            <CouponToggle id={coupon.id} active={coupon.active} />
          </div>
        ))}
      </div>
    </div>
  );
}
