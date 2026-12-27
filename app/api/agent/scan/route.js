import { NextResponse } from "next/server";
import { timingSafeEqual } from "node:crypto";
import { runVigilaAssessment } from "@/lib/vigila/agents";

export const runtime = "nodejs";
export const maxDuration = 60;

function authorized(request) {
  const expected = process.env.VIGILA_INTERNAL_API_TOKEN;
  const supplied = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  if (!expected || !supplied) return false;
  const a = Buffer.from(expected);
  const b = Buffer.from(supplied);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => ({}));
  if (typeof body.domain !== "string" || body.domain.length > 253) {
    return NextResponse.json({ error: "invalid_domain" }, { status: 400 });
  }

  try {
    const result = await runVigilaAssessment(body.domain);
    return NextResponse.json({ ok: true, result }, {
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Assessment failed";
    const status = /not enabled|verified|allowlist/i.test(message) ? 403 : 502;
    return NextResponse.json({ ok: false, error: message }, {
      status,
      headers: { "cache-control": "no-store" },
    });
  }
}
