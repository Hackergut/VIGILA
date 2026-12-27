import { NextResponse } from "next/server";
import { scanSite } from "@/lib/scanner";
import { rateLimit } from "@/lib/ratelimit";
export const runtime = "nodejs"; export const maxDuration = 30;

const CATEGORY = {
  https:"Encryption", redirect:"Encryption", hsts:"Encryption", mixed:"Encryption", caa:"Encryption",
  csp:"Headers", cspquality:"Headers", clickjacking:"Headers", nosniff:"Headers", referrer:"Headers", permissions:"Headers", cache:"Headers", cors:"Headers",
  cookies:"Cookies & consent", trackers:"Cookies & consent", consent:"Cookies & consent", reject:"Cookies & consent", cookiepolicy:"Cookies & consent",
  privacy:"Legal pages", terms:"Legal pages",
  sri:"Scripts & secrets", scripts:"Scripts & secrets", secrets:"Scripts & secrets", sourcemap:"Scripts & secrets", disclosure:"Scripts & secrets",
  forms:"Forms & data",
  securitytxt:"Disclosure & hygiene", robots:"Disclosure & hygiene", sitemap:"Disclosure & hygiene",
  spf:"Email & DNS", dmarc:"Email & DNS", mx:"Email & DNS", cname:"Email & DNS",
};

const SEVERITIES = ["critical","high","medium","low"];

// Teaser response: real score/counts + up to 2 example titles only.
// Full findings, evidence and fixes never leave the server on this route.
function teaser(r) {
  const severityCounts = Object.fromEntries(SEVERITIES.map(s => [s, 0]));
  const categoryCounts = {};
  for (const c of r.checks) {
    if (c.ok) continue;
    if (severityCounts[c.severity] !== undefined) severityCounts[c.severity]++;
    const cat = CATEGORY[c.id] || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  }
  const examples = r.findings.slice(0, 2).map(f => ({
    severity: f.severity, title: f.title, gdpr: f.gdpr,
    category: CATEGORY[r.checks.find(c => c.title === f.title)?.id] || "Other",
  }));
  return {
    domain: r.domain, https: r.https, score: r.score, grade: r.grade,
    problems: r.problems, checkCount: r.checkCount,
    passing: r.checkCount - r.problems,
    severityCounts, categoryCounts, examples,
    lockedCount: Math.max(0, r.problems - examples.length),
    scannedAt: r.scannedAt,
    method: "Intensive passive check (33 checks). Free preview shows your real score, problem counts by severity and category, and up to two examples. Full findings, evidence and fixes are unlocked with a specialist.",
  };
}

function clientIp(req) {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req) {
  const ip = clientIp(req);
  const rl = rateLimit("scan:" + ip, { limit: 8, windowMs: 60_000 });
  if (!rl.ok) {
    return NextResponse.json(
      { error: "Too many scans. Please wait a minute before trying again." },
      { status: 429, headers: { "Retry-After": String(rl.retryAfter || 60) } }
    );
  }
  try {
    const body = await req.json().catch(() => ({}));
    const url = typeof body?.url === "string" ? body.url : "";
    if (!url || url.length > 300) {
      return NextResponse.json({ error: "Enter your website address." }, { status: 400 });
    }
    return NextResponse.json(teaser(await scanSite(url)));
  } catch (e) {
    return NextResponse.json({ error: e.message || "Scan failed." }, { status: 400 });
  }
}
