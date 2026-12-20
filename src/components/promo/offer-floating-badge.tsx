"use client";

export function OfferFloatingBadge({
  visible,
  onOpen,
}: {
  visible: boolean;
  onOpen: () => void;
}) {
  if (!visible) return null;

  return (
    <button type="button" className="offer-floating-badge" onClick={onOpen}>
      Special Offer
    </button>
  );
}
