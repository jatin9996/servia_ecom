import { OfferEditor, OfferForm } from "@/components/admin/offer-form";
import { adminOffers } from "@/server/data";

function formatDate(value?: Date | string | null) {
  if (!value) return "No end date";
  return new Date(value).toLocaleString("en-IN");
}

export default async function OffersPage() {
  const offers = await adminOffers();
  return (
    <div className="flex flex-col gap-gutter-lg">
      <div>
        <span className="font-mono text-mono-sm text-secondary">OFFERS</span>
        <h1 className="mt-1 font-headline text-headline-md text-on-surface">
          Offers & promotions
        </h1>
        <p className="mt-1 font-body text-body-md text-on-surface-variant">
          Publish homepage campaigns, hero popup display, coupon highlights, and celebration settings.
        </p>
      </div>
      <OfferForm />
      <div className="space-y-2.5">
        {offers.map((offer) => (
          <div
            key={offer.id}
            className="flex flex-col gap-4 rounded-xl border border-outline-variant bg-surface-lowest p-4"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <p className="font-title text-title-md text-on-surface">{offer.title}</p>
                  <span
                    className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-wider ${
                      offer.status === "PUBLISHED"
                        ? "bg-primary text-primary-on"
                        : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {offer.status}
                  </span>
                </div>
                <p className="mt-1 font-body text-body-md text-on-surface-variant">
                  {offer.description}
                </p>
                <p className="mt-1 font-label text-label-sm text-on-surface-variant">
                  {offer.couponCode ? `${offer.couponCode} · ` : ""}
                  {offer.discountType === "PERCENT"
                    ? `${offer.discountValue}%`
                    : `₹${offer.discountValue}`}{" "}
                  off · {formatDate(offer.startsAt)} → {formatDate(offer.endsAt)}
                  {offer.celebrationEnabled
                    ? ` · ${offer.celebrationType} celebration`
                    : " · celebration off"}
                  {offer.popupEnabled === false ? " · hero popup off" : " · hero popup on"}
                  {` · priority ${offer.displayPriority ?? 0}`}
                  {` · ${offer.popupFrequency ?? "SESSION"}`}
                </p>
              </div>
              <OfferEditor offer={offer} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
