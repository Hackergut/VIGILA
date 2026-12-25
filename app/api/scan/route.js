import { NextResponse } from "next/server";
import { scanSite } from "@/lib/scanner";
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

export async function POST(req) {
  try { const { url } = await req.json(); return NextResponse.json(teaser(await scanSite(url))); }
  catch (e) { return NextResponse.json({ error: e.message || "Scan failed." }, { status: 400 }); }
}
