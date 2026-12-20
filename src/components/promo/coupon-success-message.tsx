"use client";

export function CouponSuccessMessage({
  status,
}: {
  status: "idle" | "copied" | "error";
}) {
  return (
    <p
      className={`offer-copy-feedback ${status !== "idle" ? "is-visible" : ""} ${
        status === "error" ? "is-error" : ""
      }`}
      role="status"
    >
      {status === "copied"
        ? "Coupon Copied Successfully!"
        : status === "error"
          ? "Could not copy the coupon. Please copy the code manually."
          : ""}
    </p>
  );
}
