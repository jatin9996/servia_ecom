import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { isSimulatedRazorpayOrder, razorpayConfigured } from "./payments.ts";

describe("storefront Razorpay helpers", () => {
  it("does not treat an empty public key as configured", () => {
    const previousPublic = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const previousKey = process.env.RAZORPAY_KEY_ID;
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID = "";
    process.env.RAZORPAY_KEY_ID = "";
    assert.equal(razorpayConfigured(), false);
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID = previousPublic;
    process.env.RAZORPAY_KEY_ID = previousKey;
  });

  it("detects simulated Razorpay orders", () => {
    assert.equal(isSimulatedRazorpayOrder("order_sim_abc"), true);
    assert.equal(isSimulatedRazorpayOrder("order_UFozaPVsb5apPT"), false);
  });
});
