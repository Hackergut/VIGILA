import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { createInternalDaybreakSession } from "@/lib/vigila/daybreak";

export const runtime = "nodejs";
export const maxDuration = 60;

function authorized(request) {
  const expected = process.env.VIGILA_DAYBREAK_INTERNAL_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\\s+/i, "") ?? "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const raw = await request.text();
  if (Buffer.byteLength(raw, "utf8") > 100_000) {
    return NextResponse.json({ error: "payload_too_large" }, { status: 413 });
  }

  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  try {
    const result = await createInternalDaybreakSession(body);
    return NextResponse.json(result, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Daybreak request failed";
    const status = /allowlist|verified|domain/i.test(message) ? 403
      : /disabled|not configured|must be an approved/i.test(message) ? 503
      : /invalid|expected|too_big/i.test(message) ? 400
      : 502;
    return NextResponse.json({ ok: false, error: message }, {
      status,
      headers: { "cache-control": "no-store" },
    });
  }
}
