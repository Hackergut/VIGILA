import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
export const escapeHtml = (v) => String(v ?? "")
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;").replaceAll("'", "&#39;");

const sevColor = { critical: "#ff3b30", high: "#ff6b00", medium: "#ffb020", low: "#a1a1a1" };

export async function renderHtmlReport(result) {
  let logo = "";
  try {
    const bytes = await readFile(path.join(here, "..", "assets", "vigila-logo.png"));
    logo = `data:image/png;base64,${bytes.toString("base64")}`;
  } catch {}
  const findings = result.findings || [];
  const checks = result.checks || [];
  const categories = Object.entries(result.categoryScores || {});
  const inv = result.inventory || {};
  const rows = checks.map(c => `<tr>
    <td><span class="pill ${c.ok ? "ok" : "bad"}">${c.ok ? "PASS" : "FAIL"}</span></td>
    <td><strong>${escapeHtml(c.title)}</strong><br><small>${escapeHtml(c.category)} · ${escapeHtml(c.severity)} · ${c.weight} pts</small></td>
    <td>${escapeHtml(c.plain)}<br><small>${escapeHtml(c.evidence || "")}</small></td>
    <td>${c.ok ? "—" : escapeHtml(c.fix)}<br><small>${escapeHtml(c.gdpr)}</small></td></tr>`).join("");
  const findingCards = findings.length ? findings.map((f, i) => `<article class="finding">
    <div class="finding-head"><span style="color:${sevColor[f.severity] || "#fff"}">● ${escapeHtml(String(f.severity).toUpperCase())}</span>
    <span>${escapeHtml(f.category)} · ${f.points} pts</span></div>
    <h3>${i + 1}. ${escapeHtml(f.title)}</h3><p>${escapeHtml(f.plain)}</p>
    <p><strong>Fix:</strong> ${escapeHtml(f.fix)}</p>
    <p class="muted">${escapeHtml(f.gdpr)}${f.evidence ? ` · Evidence: ${escapeHtml(f.evidence)}` : ""}</p></article>`).join("")
    : `<article class="finding"><h3>No failed checks</h3><p>All scored passive checks passed. This is not a GDPR certification.</p></article>`;
  const catRows = categories.map(([name, v]) => `<div class="cat"><div><strong>${escapeHtml(name)}</strong>
    <small>${v.earned}/${v.total} pts · ${v.failed} failed</small></div>
    <div class="bar"><i style="width:${v.percent}%"></i></div><b>${v.percent}%</b></div>`).join("");
  const list = (arr) => arr?.length ? arr.map(x => `<li>${escapeHtml(typeof x === "string" ? x : JSON.stringify(x))}</li>`).join("") : "<li>None detected</li>";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>VIGILA GDPR Scanner — ${escapeHtml(result.domain)}</title>
<style>
:root{color-scheme:dark;--bg:#050505;--panel:#101010;--line:#2a2a2a;--text:#f5f5f5;--muted:#a1a1a1;--orange:#ff6b00}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--text);font:15px/1.55 Inter,system-ui,sans-serif}
main{max-width:1180px;margin:auto;padding:36px 22px 64px}header{display:flex;gap:22px;align-items:center;border-bottom:1px solid var(--line);padding-bottom:28px}
header img{width:92px;height:auto;display:block}.eyebrow{color:var(--orange);font:700 12px ui-monospace,monospace;letter-spacing:.18em;text-transform:uppercase}
h1{font-size:clamp(34px,6vw,68px);line-height:.95;margin:6px 0}h2{font-size:28px;margin:42px 0 16px}h3{margin:8px 0}
.muted,small{color:var(--muted)}.score{display:grid;grid-template-columns:190px 1fr;gap:18px;margin:28px 0}
.scorebox,.panel,.finding{background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:22px}
.scorebox b{font-size:64px;line-height:1;color:var(--orange)}.grade{font-size:28px}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}.cat{display:grid;grid-template-columns:1fr 140px 48px;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line)}
.bar{height:8px;background:#262626;border-radius:99px;overflow:hidden}.bar i{display:block;height:100%;background:var(--orange)}
.finding{margin:12px 0}.finding-head{display:flex;justify-content:space-between;color:var(--muted);font:700 12px ui-monospace,monospace}
table{width:100%;border-collapse:collapse;background:var(--panel);border:1px solid var(--line)}th,td{text-align:left;vertical-align:top;padding:13px;border-bottom:1px solid var(--line)}
.pill{font:700 11px ui-monospace,monospace;padding:4px 8px;border-radius:99px}.ok{background:#12351f;color:#62e58d}.bad{background:#3d1712;color:#ff8a70}
code{color:#ffb27a;word-break:break-all}ul{padding-left:20px}footer{margin-top:44px;border-top:1px solid var(--line);padding-top:18px;color:var(--muted)}
@media(max-width:700px){header{align-items:flex-start}.score{grid-template-columns:1fr}.cat{grid-template-columns:1fr 80px 44px}table{display:block;overflow:auto}}
</style></head><body><main>
<header>${logo ? `<img src="${logo}" alt="VIGILA logo">` : ""}<div>
<div class="eyebrow">VIGILA · GDPR Scanner Specialist</div>
<h1>${escapeHtml(result.domain)}</h1>
<div class="muted">${escapeHtml(result.url)} · ${escapeHtml(result.scannedAt)} · scanner ${escapeHtml(result.scannerVersion || "2.0.0")}</div>
</div></header>
<section class="score"><div class="scorebox"><b>${result.score}</b><span>/100</span><div class="grade">Grade ${escapeHtml(result.grade)}</div>
<div class="muted">${result.problems} failed of ${result.checkCount} checks</div></div>
<div class="panel"><h2 style="margin-top:0">Category scores</h2>${catRows}</div></section>
<h2>Priority findings</h2>${findingCards}
<h2>Inventory</h2><section class="grid">
<div class="panel"><h3>TLS</h3><p>${escapeHtml(inv.tls?.protocol || "Unavailable")} · ${escapeHtml(inv.tls?.issuer || "Unknown issuer")}<br>
Expires: ${escapeHtml(inv.tls?.validTo || "unknown")} (${escapeHtml(inv.tls?.daysRemaining ?? "?")} days)</p></div>
<div class="panel"><h3>Trackers & consent</h3><ul>${list(inv.trackers)}</ul><p>CMP: ${escapeHtml((inv.consentPlatforms || []).join(", ") || "none detected")}</p></div>
<div class="panel"><h3>Cookies (values never shown)</h3><ul>${list((inv.cookies || []).map(c =>
  `${c.name} · Secure=${c.secure} HttpOnly=${c.httpOnly} SameSite=${c.sameSite || "missing"} lifetime=${c.lifetimeDays ?? "session"}d`))}</ul></div>
<div class="panel"><h3>Forms</h3><ul>${list((inv.forms || []).map(f =>
  `#${f.index} ${f.method} ${f.action} · personal: ${f.personalFields.join(", ") || "none"} · consent checkbox: ${f.hasConsentCheckbox}`))}</ul></div>
<div class="panel"><h3>Legal pages</h3><ul>${list(Object.entries(inv.legalPages || {}).map(([k, v]) =>
  `${k}: ${v.url || "not found"} · ${v.signalScore ?? 0}/${v.signalTotal ?? 0} signals · ${v.words ?? 0} words`))}</ul></div>
<div class="panel"><h3>External hosts</h3><ul>${list(inv.externalHosts)}</ul></div>
<div class="panel"><h3>DNS / email</h3><p>SPF: <code>${escapeHtml(inv.dns?.spf || "missing")}</code><br>
DMARC: <code>${escapeHtml(inv.dns?.dmarc || "missing")}</code><br>DKIM selectors: ${escapeHtml((inv.dns?.dkimSelectors || []).join(", ") || "none on common selectors")}<br>
MX: ${escapeHtml((inv.dns?.mx || []).join("; ") || "none")}<br>CAA: ${escapeHtml((inv.dns?.caa || []).join("; ") || "none")}</p></div>
<div class="panel"><h3>Discovery</h3><p>security.txt: ${escapeHtml(inv.securityTxt?.contact || "not found")}<br>
robots.txt status: ${escapeHtml(inv.robots?.status ?? 0)}<br>Sitemap status: ${escapeHtml(inv.sitemap?.status ?? 0)} · URLs: ${escapeHtml(inv.sitemap?.urlCount ?? 0)}</p></div>
</section>
<h2>All checks</h2><table><thead><tr><th>Status</th><th>Check</th><th>Evidence</th><th>Remediation / reference</th></tr></thead><tbody>${rows}</tbody></table>
<h2>Method & limitations</h2><div class="panel"><p>${escapeHtml(result.method)}</p><ul>${list(result.limitations)}</ul></div>
<footer>VIGILA passive scanner. Authorised use only. This report is technical evidence, not legal advice or GDPR certification.</footer>
</main></body></html>`;
}
