import type { Metadata } from "next";
import { TrackOrderForm } from "@/components/checkout/track-order-form";

export const metadata: Metadata = {
  title: "Track Order",
  description: "Look up your Seravia order status and dispatch details.",
};

export default function TrackOrderPage() {
  return (
    <div className="page flex flex-col gap-6 py-14">
      <TrackOrderForm />
    </div>
  );
}
