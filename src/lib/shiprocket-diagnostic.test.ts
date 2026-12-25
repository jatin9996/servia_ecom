import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DIAGNOSTIC_CHECK_LABELS,
  READINESS_CHECK_LABELS,
  diagnosticContainsSecret,
} from "./shiprocket-diagnostic.ts";

describe("shiprocket diagnostic display", () => {
  it("lists the required account verification checks", () => {
    assert.equal(DIAGNOSTIC_CHECK_LABELS.length, 10);
    assert.equal(DIAGNOSTIC_CHECK_LABELS[0][1], "Credentials configured");
    assert.equal(READINESS_CHECK_LABELS.length, 7);
    assert.equal(READINESS_CHECK_LABELS[6][1], "Live shipment readiness");
  });

  it("rejects payloads that expose credentials or tokens", () => {
    assert.equal(
      diagnosticContainsSecret({
        accountAuthentication: "PASS",
        apiTokenReceived: "PASS",
      }),
      false,
    );
    assert.equal(diagnosticContainsSecret({ token: "abc" }), true);
    assert.equal(diagnosticContainsSecret({ password: "secret" }), true);
  });

  it("allows classified authentication diagnostics without secret fields", () => {
    assert.equal(
      diagnosticContainsSecret({
        error: "Shiprocket rejected the API user email or password. Upstream HTTP 400.",
        applicationStatus: 503,
        upstreamStatus: 400,
        failureKind: "invalid_credentials",
        providerMessage: "Invalid email and password combination",
      }),
      false,
    );
  });
});
