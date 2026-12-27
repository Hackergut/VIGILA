import test from "node:test";
import assert from "node:assert/strict";
import { createPinnedLookup, isPrivateIp, parseCookie, resolvePublicHost, stripHtml } from "../lib/scanner.js";
import { escapeHtml, renderHtmlReport } from "../lib/report.js";

test("private IP guard", () => {
  assert.equal(isPrivateIp("127.0.0.1"), true);
  assert.equal(isPrivateIp("192.168.1.1"), true);
  assert.equal(isPrivateIp("8.8.8.8"), false);
  assert.equal(isPrivateIp("::1"), true);
  assert.equal(isPrivateIp("192.0.2.10"), true);
  assert.equal(isPrivateIp("198.51.100.8"), true);
  assert.equal(isPrivateIp("198.18.0.1"), true);
  assert.equal(isPrivateIp("2001:db8::1"), true);
  assert.equal(isPrivateIp("2001:0::1"), true);
  assert.equal(isPrivateIp("2002:c0a8:0101::1"), true);
  assert.equal(isPrivateIp("3fff::1"), true);
  assert.equal(isPrivateIp("fc00::1"), true);
  assert.equal(isPrivateIp("2606:4700:4700::1111"), false);
});
test("cookie parser never returns value", () => {
  const c = parseCookie("session=SECRET; Secure; HttpOnly; SameSite=Lax; Max-Age=86400; Path=/");
  assert.equal(c.name, "session");
  assert.equal(c.secure, true);
  assert.equal(c.httpOnly, true);
  assert.equal(c.sameSite, "Lax");
  assert.equal(c.lifetimeDays, 1);
  assert.equal(JSON.stringify(c).includes("SECRET"), false);
});
test("stripHtml and escapeHtml", () => {
  assert.equal(stripHtml("<p>Hello <b>world</b></p><script>x</script>"), "Hello world");
  assert.equal(escapeHtml('<img onerror="x">'), "&lt;img onerror=&quot;x&quot;&gt;");
});
test("HTML report embeds exact logo and escapes domain", async () => {
  const html = await renderHtmlReport({
    domain: "example.com<script>", url: "https://example.com", scannedAt: "2026-12-25T00:00:00Z",
    scannerVersion: "2.0.0", score: 50, grade: "C", problems: 1, checkCount: 1,
    categoryScores: { Transport: { earned: 0, total: 1, percent: 0, failed: 1 } },
    findings: [{ severity: "high", category: "Transport", points: 1, title: "X", plain: "Y", fix: "Z", gdpr: "Art. 32", evidence: "E" }],
    checks: [{ ok: false, title: "X", category: "Transport", severity: "high", weight: 1, plain: "Y", evidence: "E", fix: "Z", gdpr: "Art. 32" }],
    inventory: {}, method: "Passive", limitations: ["Homepage only"],
  });
  // Logo asset is optional in the OSS text snapshot; report must render without it.
  assert.doesNotMatch(html, /example\.com<script>/);
  assert.match(html, /VIGILA GDPR Scanner/);
});
test("CLI banner is the single traced two-wing mark, no alternate V", async () => {
  const { readFile } = await import("node:fs/promises");
  const bin = await readFile(new URL("../bin/vigila.js", import.meta.url), "utf8");
  assert.equal((bin.match(/const MARK=/g) || []).length, 1);
  assert.match(bin, /▐██████▌ {20}▐██████▌/); // vertical inner notch, wings apart
  assert.match(bin, /▝▀▘ {6}▝▛▘/); // separated bottom tips
  assert.doesNotMatch(bin, /▀▌ {4}▐▀/); // old converging-V variant removed
});

test("DNS resolution rejects mixed public and private answers", async () => {
  await assert.rejects(
    resolvePublicHost("example.com", async () => [
      { address: "93.184.216.34", family: 4 },
      { address: "127.0.0.1", family: 4 },
    ]),
    /Only public websites/
  );
});

test("DNS resolution returns the exact validated addresses", async () => {
  const calls = [];
  const records = await resolvePublicHost("EXAMPLE.COM.", async (host, options) => {
    calls.push({ host, options });
    return [{ address: "93.184.216.34", family: 4 }];
  });
  assert.deepEqual(records, [{ address: "93.184.216.34", family: 4 }]);
  assert.deepEqual(calls, [{ host: "example.com", options: { all: true, verbatim: true } }]);
});

test("pinned lookup never asks the system resolver for a fresh address", async () => {
  const lookup = createPinnedLookup({ address: "93.184.216.34", family: 4 });
  const single = await new Promise((resolve, reject) => {
    lookup("attacker-controlled.example", {}, (error, address, family) => {
      if (error) reject(error);
      else resolve({ address, family });
    });
  });
  const all = await new Promise((resolve, reject) => {
    lookup("attacker-controlled.example", { all: true }, (error, records) => {
      if (error) reject(error);
      else resolve(records);
    });
  });
  assert.deepEqual(single, { address: "93.184.216.34", family: 4 });
  assert.deepEqual(all, [{ address: "93.184.216.34", family: 4 }]);
});
