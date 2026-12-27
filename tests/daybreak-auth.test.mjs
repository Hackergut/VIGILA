import test from "node:test";
import assert from "node:assert/strict";
import { isAuthorizedBearer } from "../lib/vigila/auth.mjs";

function request(value) {
  return new Request("https://internal.example/api", {
    method: "POST",
    headers: value ? { authorization: value } : {},
  });
}

test("accepts a correctly formatted bearer token", () => {
  assert.equal(isAuthorizedBearer(request("Bearer test-secret"), "test-secret"), true);
});

test("accepts case-insensitive Bearer scheme and extra separator whitespace", () => {
  assert.equal(isAuthorizedBearer(request("bEaReR   test-secret"), "test-secret"), true);
});

test("rejects missing, malformed, empty and incorrect tokens", () => {
  assert.equal(isAuthorizedBearer(request(null), "test-secret"), false);
  assert.equal(isAuthorizedBearer(request("Basic test-secret"), "test-secret"), false);
  assert.equal(isAuthorizedBearer(request("Bearer "), "test-secret"), false);
  assert.equal(isAuthorizedBearer(request("Bearer wrong"), "test-secret"), false);
  assert.equal(isAuthorizedBearer(request("Bearer test-secret"), ""), false);
});
