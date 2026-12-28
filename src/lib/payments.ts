export function razorpayConfigured() {
  const key =
    process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID || "";
  return key.startsWith("rzp_test_") || key.startsWith("rzp_live_");
}

export function isSimulatedRazorpayOrder(razorpayOrderId?: string | null) {
  return !razorpayOrderId || razorpayOrderId.startsWith("order_sim_");
}
