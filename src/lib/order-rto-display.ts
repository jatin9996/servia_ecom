export function customerOrderTimelineStatus(orderStatus: string, shipmentStatus?: string | null) {
  if (
    orderStatus === "RETURNED" ||
    shipmentStatus === "RTO" ||
    shipmentStatus === "RTO_DELIVERED"
  ) {
    return "SHIPPED";
  }
  return orderStatus;
}

export function customerRtoMessage(orderStatus: string, shipmentStatus?: string | null) {
  if (orderStatus === "RETURNED" || shipmentStatus === "RTO_DELIVERED") {
    return "This shipment was returned to origin and was not delivered to the customer.";
  }
  if (shipmentStatus === "RTO") {
    return "This shipment is returning to origin and was not delivered to the customer.";
  }
  return null;
}
