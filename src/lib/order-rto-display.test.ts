import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  customerOrderTimelineStatus,
  customerRtoMessage,
} from "./order-rto-display.ts";

describe("customer RTO display", () => {
  it("does not treat an RTO shipment as customer delivery", () => {
    assert.equal(customerOrderTimelineStatus("SHIPPED", "RTO_DELIVERED"), "SHIPPED");
    assert.equal(customerOrderTimelineStatus("RETURNED", "RTO_DELIVERED"), "SHIPPED");
    assert.match(
      customerRtoMessage("RETURNED", "RTO_DELIVERED") ?? "",
      /returned to origin/,
    );
  });
});
