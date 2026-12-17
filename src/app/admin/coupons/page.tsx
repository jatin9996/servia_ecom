import { store } from "@/lib/store";
import { CouponForm, CouponToggle } from "@/components/admin/coupon-form";

export default async function CouponsPage() {
  const coupons = [...store.coupons].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow">Offers</p>
        <h1 className="mt-1.5 font-serif text-4xl text-ink">Promo codes</h1>
      </div>
      <CouponForm />
      <div className="space-y-2.5">
        {coupons.map((coupon) => (
          <div
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-line bg-paper p-4 text-sm"
          >
            <div>
              <div className="flex items-center gap-2.5">
                <p className="font-semibold tracking-wide text-ink">{coupon.code}</p>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                    coupon.active ? "bg-sage text-ivory" : "bg-sand text-stone"
                  }`}
                >
                  {coupon.active ? "Live" : "Paused"}
                </span>
              </div>
              <p className="mt-1 text-xs text-stone">
                {coupon.type === "PERCENT" ? `${coupon.value}%` : `₹${coupon.value}`} off · min order ₹{coupon.minOrder}
              </p>
            </div>
            <CouponToggle id={coupon.id} active={coupon.active} />
          </div>
        ))}
      </div>
    </div>
  );
}
