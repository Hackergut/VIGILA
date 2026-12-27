import test from "node:test";
import assert from "node:assert/strict";
import { makeCliReport, shouldFail } from "../lib/cli-output.js";

const sample = {
  domain: "example.com",
  url: "https://example.com/path?token=secret#fragment",
  status: 200,
  score: 72,
  grade: "B",
  checkCount: 44,
  scannedAt: "2026-12-27T00:00:00.000Z",
  scannerVersion: "2.0.0",
  findings: [
    { id: "tls", severity: "high", title: "TLS issue", evidence: "certificate" },
    { id: "cookie", severity: "low", title: "Cookie issue" },
  ],
  checks: [{ id: "tls", ok: false }],
  categoryScores: { Transport: { percent: 50 } },
  inventory: {
    headers: { "set-cookie": "session=secret", "content-type": "text/html" },
    cookies: [{ name: "session", secure: true }],
  },
  limitations: ["Homepage-only review"],
};

test("CLI JSON report is versioned, stable and redacts sensitive values", () => {
  const report = makeCliReport(sample, { generatedAt: sample.scannedAt });
  assert.equal(report.schemaVersion, "1.0.0");
  assert.equal(report.scanner.version, "2.0.0");
  assert.equal(report.target.url, "https://example.com/path");
  assert.equal(report.summary.findings, 2);
  assert.equal(report.summary.counts.high, 1);
  assert.equal(report.summary.counts.low, 1);
  assert.equal(report.inventory.headers["set-cookie"], "[REDACTED]");
  assert.equal(JSON.stringify(report).includes("secret"), false);
});

test("teaser output omits detailed inventory and limits findings", () => {
  const report = makeCliReport(sample, { full: false });
  assert.equal(report.findings.length, 2);
  assert.equal("inventory" in report, false);
  assert.equal("checks" in report, false);
});

test("CI severity thresholds fail at and above selected severity", () => {
  const report = makeCliReport(sample);
  assert.equal(shouldFail(report, { failOn: "critical" }), false);
  assert.equal(shouldFail(report, { failOn: "high" }), true);
  assert.equal(shouldFail(report, { failOn: "low" }), true);
  assert.equal(shouldFail(report, { failUnder: 75 }), true);
  assert.equal(shouldFail(report, { failUnder: 70 }), false);
  assert.throws(() => shouldFail(report, { failOn: "urgent" }), /Invalid --fail-on/);
});
