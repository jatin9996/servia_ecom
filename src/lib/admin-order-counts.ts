export function isRazorpayPaymentMethod(method?: string | null) {
  const value = (method || "").trim().toUpperCase();
  return value === "RAZORPAY" || value === "ONLINE";
}

export function isCodPaymentMethod(method?: string | null) {
  return (method || "").trim().toUpperCase() === "COD";
}

export function countAdminOrderMethods(
  orders: Array<{ paymentMethod?: string | null }>,
) {
  return {
    total: orders.length,
    razorpay: orders.filter((order) => isRazorpayPaymentMethod(order.paymentMethod)).length,
    cod: orders.filter((order) => isCodPaymentMethod(order.paymentMethod)).length,
  };
}
