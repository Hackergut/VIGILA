import { NextResponse } from "next/server";
import { addLead, updateLead } from "@/lib/leads";
import { cleanAttribution, firePushHousePostback } from "@/lib/funnel";
export const runtime = "nodejs";

/* VIGILA Agent install request from the cloned Space home.
 * Same request/response shape as the Space requestAgentInstall
 * action; the request is saved through the existing lead store
 * (Blob) as a dedicated type so it lands in the same owner queue,
 * with the full agent payload attached. No public download: a
 * specialist verifies authorization first, exactly as Space. */

const SCOPES = ["gdpr", "vulnerabilities", "fix-queue"];
const CADENCES = ["continuous", "daily", "weekly"];

function publicHostname(input) {
  let raw = String(input || "").trim().toLowerCase().slice(0, 253);
  raw = raw.replace(/^https?:\/\//, "").split("/")[0].split("?")[0].split("#")[0];
  raw = raw.replace(/:\d+$/, "").replace(/\.$/, "");
  if (!/^(?=.{4,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(raw)) return null;
  if (raw === "localhost" || raw.endsWith(".local") || raw.endsWith(".internal") || raw.endsWith(".lan")) return null;
  return raw;
}

function agentReference() {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(8);
  crypto.getRandomValues(bytes);
  return `VG-AGT-${[...bytes].map(b => alphabet[b % alphabet.length]).join("")}`;
}

export async function POST(req) {
  try {
    const b = await req.json();
    const clean = (v, n = 500) => String(v || "").trim().slice(0, n);
    const name = clean(b.name, 120);
    const email = clean(b.email, 200);
    const domain = publicHostname(b.domain);
    const scopes = Array.isArray(b.scopes) ? [...new Set(b.scopes.filter(s => SCOPES.includes(s)))] : [];
    const cadence = CADENCES.includes(b.cadence) ? b.cadence : null;
    const stack = clean(b.stack, 80);
    if (!name) return NextResponse.json({ error: "Please add your name." }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Enter a valid email address" }, { status: 400 });
    }
    if (!domain) {
      return NextResponse.json(
        { error: "Enter a valid public domain you own or are authorized to audit, for example yourcompany.com." },
        { status: 400 },
      );
    }
    if (scopes.length < 1) return NextResponse.json({ error: "Choose at least one agent scope." }, { status: 400 });
    if (!cadence) return NextResponse.json({ error: "Choose a scan cadence." }, { status: 400 });
    if (b.authorized !== true) {
      return NextResponse.json({ error: "Confirm you own or may audit this domain." }, { status: 400 });
    }
    if (b.consent !== true) {
      return NextResponse.json({ error: "Consent is required so we can contact you." }, { status: 400 });
    }
    const reference = agentReference();
    const row = await addLead({
      type: "agent-install",
      source: "agent-install",
      name, email, phone: "", site: domain,
      plan: `VIGILA Agent — ${cadence}`,
      topic: `Agent install ${reference}`,
      time: "", message: stack ? `Stack: ${stack}` : "",
      consent: true, marketing: false,
      attribution: cleanAttribution(b.attribution),
      scan: null,
      agent: { reference, domain, scopes, cadence, stack: stack || null, status: "queued" },
    });
    if (!row.deduped) {
      const postback = await firePushHousePostback(row.attribution, "lead");
      await updateLead(row.id, { postback }).catch(() => null);
    }
    return NextResponse.json({
      ok: true,
      reference,
      domain,
      status: "queued",
      scopes,
      cadence,
      nextSteps: [
        "A specialist verifies that you control or may audit this domain.",
        "We provision the VIGILA Agent for the domain — no public download, no exposed scanner file.",
        "First sweep: GDPR-specialist analysis plus domain vulnerability discovery.",
        "Every flaw found enters one prioritized fix queue, with evidence and the correction to apply.",
      ],
    });
  } catch (e) {
    return NextResponse.json(
      { error: e.message || "Could not save your request." },
      { status: e.code === "STORAGE_NOT_CONNECTED" ? 503 : 400 },
    );
  }
}
