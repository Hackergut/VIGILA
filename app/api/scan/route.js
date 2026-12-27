import { NextResponse } from "next/server";
import { failTeaser45, legacyTeaser45, scanSite45, teaser45 } from "@/lib/scanner45";
export const runtime = "nodejs"; export const maxDuration = 30;

/* Both shapes run the same 45-check scanner (lib/scanner45.js, ported
 * from the Space analyze/probes). Full findings, evidence and fixes
 * never leave the server on this route — teaser only.
 *
 * { domain } -> Space response shape for the cloned Space home:
 *   score, real counts by severity/category, up to two example
 *   findings (the least severe, title only), every other problem as
 *   a locked generic row, meta.checks = 45. Errors as ok:false
 *   payloads exactly like the Space action.
 * { url }    -> legacy /free-scan teaser shape, checkCount = 45. */
export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  if (typeof body.domain === "string") {
    const domain = body.domain.trim().slice(0, 253);
    if (domain.length < 3) {
      return NextResponse.json(failTeaser45(domain, "Enter a valid public domain, for example yourcompany.com (no IP addresses or local network names)."));
    }
    try {
      return NextResponse.json(teaser45(await scanSite45(domain)));
    } catch (e) {
      return NextResponse.json(failTeaser45(domain, e.message || "Scan failed. Please try again."));
    }
  }
  try { return NextResponse.json(legacyTeaser45(await scanSite45(body.url))); }
  catch (e) { return NextResponse.json({ error: e.message || "Scan failed." }, { status: 400 }); }
}
