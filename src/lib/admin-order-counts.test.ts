import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { countAdminOrderMethods } from "./admin-order-counts.ts";

describe("admin order counters", () => {
  it("counts RAZORPAY orders instead of looking for ONLINE", () => {
    assert.deepEqual(
      countAdminOrderMethods([
        { paymentMethod: "RAZORPAY" },
        { paymentMethod: "COD" },
        { paymentMethod: "ONLINE" },
      ]),
      { total: 3, razorpay: 2, cod: 1 },
    );
  });
});
