import type { Offer, PopupFrequency } from "@/lib/types";

export function offerCampaignId(offer: Offer) {
  return offer.campaignId ?? offer.id;
}

export function isOfferLive(offer: Offer, now = Date.now()) {
  const start = offer.startsAt ? new Date(offer.startsAt).getTime() : 0;
  if (start && start > now) return false;
  if (offer.endsAt) {
    const end = new Date(offer.endsAt).getTime();
    if (Number.isFinite(end) && end <= now) return false;
  }
  return true;
}

export function isPopupOffer(offer: Offer, now = Date.now()) {
  if (offer.popupEnabled === false) return false;
  return isOfferLive(offer, now);
}

export function pickPopupOffer(offers: Offer[], now = Date.now()) {
  return (
    [...offers]
      .filter((offer) => isPopupOffer(offer, now))
      .sort((a, b) => {
        const priority = (b.displayPriority ?? 0) - (a.displayPriority ?? 0);
        if (priority !== 0) return priority;
        return 0;
      })[0] ?? null
  );
}

function popupStorage(frequency: PopupFrequency | string | undefined) {
  return frequency === "ONCE" ? window.localStorage : window.sessionStorage;
}

function popupKey(campaignId: string) {
  return `seravia-offer-popup:${campaignId}`;
}

export function hasSeenPopup(offer: Offer) {
  const frequency = offer.popupFrequency ?? "SESSION";
  const key = popupKey(offerCampaignId(offer));
  if (frequency === "ALWAYS") {
    return window.sessionStorage.getItem(key) === "closed";
  }
  return Boolean(popupStorage(frequency).getItem(key));
}

export function markPopupSeen(offer: Offer, state: "shown" | "closed") {
  const frequency = offer.popupFrequency ?? "SESSION";
  const key = popupKey(offerCampaignId(offer));
  if (frequency === "ALWAYS") {
    window.sessionStorage.setItem(key, state);
    return;
  }
  popupStorage(frequency).setItem(key, state);
}

export function formatOfferValue(offer: Offer) {
  if (String(offer.discountType) === "FLAT") {
    return `Get ₹${offer.discountValue} OFF`;
  }
  return `Get ${offer.discountValue}% OFF`;
}

export function formatOfferDiscount(offer: Offer) {
  if (String(offer.discountType) === "FLAT") {
    return { amount: `₹${offer.discountValue}`, suffix: "OFF" };
  }
  return { amount: `${offer.discountValue}%`, suffix: "OFF" };
}
