import { NextResponse } from "next/server";
import { addLead, storageConfigured, updateLead } from "@/lib/leads";
import { cleanAttribution, firePushHousePostback } from "@/lib/funnel";
export const runtime = "nodejs";
export async function GET() { return NextResponse.json({ storageConfigured: storageConfigured() }); }
export async function POST(req) {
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
    // Space home clone sends its original source (form/chat/
    // exit-intent/pricing/threat-brief); keep it verbatim alongside
    // the mapped funnel type instead of overwriting it.
    const spaceSource = ["form","chat","exit-intent","pricing","threat-brief"].includes(b.source) ? b.source : null;
    const row = await addLead({
      type, source: spaceSource || type, name: name || (type === "callback" ? "Callback request" : "Popup request"),
      email, phone, site: clean(b.site, 300), plan: clean(b.plan, 120),
      topic: clean(b.topic, 160), time: clean(b.time, 120), message: clean(b.message, 2000),
      consent: Boolean(b.consent), marketing: Boolean(b.marketing),
      attribution: cleanAttribution(b.attribution),
      scan: b.scan && typeof b.scan === "object" ? { domain: clean(b.scan.domain,200), score: Number.isFinite(b.scan.score)?b.scan.score:null, grade: clean(b.scan.grade,10), problems: Number.isFinite(b.scan.problems)?b.scan.problems:null } : null,
    });
    let postback = { status: "skipped", reason: "deduped" };
    if (!row.deduped) {
      postback = await firePushHousePostback(row.attribution, "lead");
      await updateLead(row.id, { postback }).catch(() => null);
    }
    return NextResponse.json({ ok: true, ref: row.id, deduped: Boolean(row.deduped), postback: postback.status });
  } catch (e) {
    return NextResponse.json({ error: e.message || "Could not save." }, { status: e.code === "STORAGE_NOT_CONNECTED" ? 503 : 400 });
  }
}
