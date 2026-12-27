import { NextResponse } from "next/server";
import { addLead, storageConfigured } from "@/lib/leads";
import { rateLimit } from "@/lib/ratelimit";
export const runtime = "nodejs";

function clientIp(req) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function GET() {
  return NextResponse.json({ storageConfigured: storageConfigured() });
}

export async function POST(req) {
  const ip = clientIp(req);
  const rl = rateLimit("lead:" + ip, { limit: 12, windowMs: 60_000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many requests. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter || 60) } }
    );
  }
  try {
    const b = await req.json();
    const clean = (v, n = 500) => String(v || "").trim().slice(0, n);
    const type = ["contact","callback","chat","exit-intent","threat-brief"].includes(b.type) ? b.type : "contact";
    const name = clean(b.name, 120), email = clean(b.email, 200), phone = clean(b.phone, 60);
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    const phoneOk = phone.replace(/\D/g, "").length >= 7;
    if (type === "callback") {
      if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
      if (!phoneOk) return NextResponse.json({ error: "Please add a valid phone number for the callback." }, { status: 400 });
      if (email && !emailOk) return NextResponse.json({ error: "That email does not look valid." }, { status: 400 });
      if (!b.consent) return NextResponse.json({ error: "Consent is required so we can call you." }, { status: 400 });
    } else if (type === "threat-brief") {
      if (!emailOk) return NextResponse.json({ error: "Please add a valid email." }, { status: 400 });
      if (!b.marketing) return NextResponse.json({ error: "Please tick the consent box to receive the brief." }, { status: 400 });
    } else if (type === "exit-intent") {
      if (!emailOk && !phoneOk) return NextResponse.json({ error: "Add an email for the report or a phone number for a callback." }, { status: 400 });
    } else if (type === "chat") {
      if (!emailOk) return NextResponse.json({ error: "Please add a valid email." }, { status: 400 });
    } else {
      if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
      if (!emailOk) return NextResponse.json({ error: "Please add a valid email." }, { status: 400 });
      if (!b.consent) return NextResponse.json({ error: "Consent is required so we can contact you." }, { status: 400 });
    }
    const row = await addLead({
      type, source: type, name: name || (type === "callback" ? "Callback request" : "Popup request"),
      email, phone, site: clean(b.site, 300), plan: clean(b.plan, 120),
      topic: clean(b.topic, 160), time: clean(b.time, 120), message: clean(b.message, 2000),
      consent: Boolean(b.consent), marketing: Boolean(b.marketing),
    });
    return NextResponse.json({ ok: true, ref: row.id });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Could not save." }, { status: e.code === "STORAGE_NOT_CONNECTED" ? 503 : 400 });
  }
}
