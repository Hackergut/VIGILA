import dns from "node:dns/promises";
import net from "node:net";

// Intensive passive scanner: 33 weighted checks = 100. Passive only, no exploitation. The open-core CLI (scanner/) runs a separate, deeper 44-check engine.

function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const p = ip.split(".").map(Number);
    return p[0]===10||p[0]===127||p[0]===0||(p[0]===172&&p[1]>=16&&p[1]<=31)||
      (p[0]===192&&p[1]===168)||(p[0]===169&&p[1]===254)||
      (p[0]===100&&p[1]>=64&&p[1]<=127)||p[0]>=224;
  }
  const s = ip.toLowerCase();
  return s==="::1"||s==="::"||s.startsWith("fe80")||s.startsWith("fc")||s.startsWith("fd")||
    s.startsWith("::ffff:127")||s.startsWith("::ffff:10")||s.startsWith("::ffff:192.168")||s.startsWith("::ffff:169.254");
}

export async function assertPublicHost(hostname) {
  const h = String(hostname||"").toLowerCase().replace(/\.$/,"");
  if (!h || h==="localhost" || h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".lan") || net.isIP(h)) {
    throw new Error("Only public websites can be scanned. Enter a public domain name, not an IP address or local host.");
  }
  let records;
  try { records = await dns.lookup(h, { all: true }); }
  catch { throw new Error("That domain could not be resolved. Check the spelling and try again."); }
  if (!records.length || records.some(r => isPrivateIp(r.address))) {
    throw new Error("Only public websites can be scanned.");
  }
}

async function readCapped(res, cap = 512 * 1024) {
  if (!res.body) return "";
  const reader = res.body.getReader();
  const chunks = []; let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.length;
    if (total > cap) { chunks.push(value.slice(0, value.length - (total - cap))); try { await reader.cancel(); } catch {} break; }
    chunks.push(value);
  }
  return Buffer.concat(chunks.map(c => Buffer.from(c))).toString("utf8");
}

async function fetchSafe(url, ms = 8000, method = "GET") {
  let current = url;
  for (let hop = 0; hop <= 3; hop++) {
    const u = new URL(current);
    if (!["http:","https:"].includes(u.protocol)) throw new Error("Only http and https sites can be scanned.");
    if (u.username || u.password) throw new Error("URLs with embedded credentials cannot be scanned.");
    await assertPublicHost(u.hostname);
    const res = await fetch(u, {
      method, redirect: "manual",
      signal: AbortSignal.timeout(ms),
      headers: { "user-agent": "VIGILA-Passive-Scanner/1.0 (+free site check)", accept: "text/html,*/*" },
    });
    if ([301,302,303,307,308].includes(res.status) && res.headers.get("location")) {
      if (hop === 3) throw new Error("Too many redirects.");
      current = new URL(res.headers.get("location"), u).href;
      continue;
    }
    return { res, finalUrl: u.href };
  }
  throw new Error("Too many redirects.");
}


async function probe(url, ms=4000, method="GET"){
  try{ const r=await fetchSafe(url,ms,method); const body=method==="GET"?await readCapped(r.res,128*1024):"";
    return {status:r.res.status,headers:Object.fromEntries([...r.res.headers.entries()].map(([k,v])=>[k.toLowerCase(),v])),body,finalUrl:r.finalUrl};
  }catch{ return {status:0,headers:{},body:"",finalUrl:url}; }
}
async function doh(name,type){
  try{ const r=await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
    {headers:{accept:"application/dns-json"},signal:AbortSignal.timeout(4000)});
    const j=await r.json(); return {status:j.Status,answers:(j.Answer||[]).map(a=>String(a.data).replace(/^"|"$/g,""))};
  }catch{ return {status:-1,answers:[]}; }
}

const TRACKERS = ["googletagmanager.com","google-analytics.com","connect.facebook.net","hotjar.com",
  "clarity.ms","segment.com","mixpanel.com","fullstory.com","tiktok.com/i18n/pixel","snap.licdn.com",
  "doubleclick.net","adsbygoogle","plausible.io/js","matomo"];

const cache = new Map(); // hostname -> {at, result}, 60s

export async function scanSite(input) {
  let raw = String(input||"").trim().slice(0, 300);
  if (!raw) throw new Error("Enter your website address.");
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  let start;
  try { start = new URL(raw); } catch { throw new Error("That does not look like a valid website address."); }
  await assertPublicHost(start.hostname);
  const key = start.hostname.toLowerCase();
  const hit = cache.get(key);
  if (hit && Date.now() - hit.at < 60_000) return hit.result;

  let fetched;
  try { fetched = await fetchSafe(start.href); }
  catch (e) {
    if (start.protocol === "https:" && !/public|resolved|credentials|redirect/i.test(e.message)) {
      fetched = await fetchSafe("http://" + start.host + start.pathname);
    } else throw e;
  }
  const { res, finalUrl } = fetched;
  const final = new URL(finalUrl);
  const html = await readCapped(res);
  const h = Object.fromEntries([...res.headers.entries()].map(([k,v]) => [k.toLowerCase(), v]));
  const lower = html.toLowerCase();
  const https = final.protocol === "https:";

  // security.txt in parallel spirit: quick separate probe, never blocks the scan.
  const rootDomain = final.hostname.split(".").slice(-2).join(".");
  const [sec, robots, sitemapP, httpP, optionsP, spfD, dmarcD, mxD, caaD, cnameD] = await Promise.all([
    probe(new URL("/.well-known/security.txt", final).href),
    probe(new URL("/robots.txt", final).href),
    probe(new URL("/sitemap.xml", final).href),
    probe("http://" + final.host + "/"),
    probe(final.href, 4000, "OPTIONS"),
    doh(rootDomain, "TXT"), doh("_dmarc." + rootDomain, "TXT"),
    doh(rootDomain, "MX"), doh(rootDomain, "CAA"), doh(final.hostname, "CNAME"),
  ]);
  const hasSecurityTxt = sec.status === 200 && /contact\s*:/i.test(sec.body);
  let cnameDangling = false;
  if (cnameD.answers.length) {
    const target = cnameD.answers[0].replace(/\.$/, "");
    const t = await doh(target, "A");
    cnameDangling = t.status === 3 || (t.status === 0 && t.answers.length === 0);
  }

  const cookies = res.headers.getSetCookie ? res.headers.getSetCookie() : (h["set-cookie"] ? [h["set-cookie"]] : []);
  const badCookies = cookies.filter(c => !/;\s*secure/i.test(c) || !/;\s*httponly/i.test(c) || !/;\s*samesite/i.test(c));
  const foundTrackers = TRACKERS.filter(t => lower.includes(t));
  const extScripts = [...html.matchAll(/<script[^>]+src=["'](https?:\/\/[^"']+)["'][^>]*>/gi)];
  const noSri = extScripts.filter(m => { try { return new URL(m[1]).hostname !== final.hostname && !/integrity=/i.test(m[0]); } catch { return false; } });
  const mixed = https && /(?:src|href)=["']http:\/\//i.test(html);
  const hasForm = /<form[\s>]/i.test(html);
  const unsafeForm = hasForm && ((/type=["']password["']/i.test(html) && !https) || /<form[^>]+action=["']http:\/\//i.test(html));
  const hasPrivacy = /privacy/i.test(html);
  const consentMarkers = /(cookie[^<]{0,40}(accept|consent|banner|policy|preferences)|accept all|reject all|consent)/i.test(html);
  const needsConsent = foundTrackers.length > 0 || cookies.length > 0;
  const disclosure = /\d+\.\d+/.test(h["server"] || "") || Boolean(h["x-powered-by"]) ||
    /(wordpress|jquery|bootstrap|drupal|joomla)[\/\- ]?\d+\.\d+/i.test(html) ||
    /<meta[^>]+name=["']generator["'][^>]*\d+\.\d+/i.test(html);


  const csp = h["content-security-policy"] || "";
  const cspWeak = /unsafe-inline|unsafe-eval|script-src[^;]*\*/i.test(csp);
  const scriptHosts = [...new Set(extScripts.map(m=>{try{return new URL(m[1]).hostname}catch{return ""}}).filter(x=>x&&x!==final.hostname))];
  const secretPatterns = [["AWS access key",/AKIA[0-9A-Z]{16}/],["Google API key",/AIza[0-9A-Za-z_\-]{35}/],
    ["Stripe live key",/sk_live_[0-9A-Za-z]{16,}/],["private key block",/-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/],
    ["bearer token",/Bearer\s+[A-Za-z0-9_\-\.]{24,}/],["hardcoded api_key",/(?:api[_-]?key|secret)\s*[:=]\s*["'][A-Za-z0-9_\-]{20,}["']/i]];
  const secretHits = secretPatterns.filter(([,re])=>re.test(html)).map(([n])=>n);
  const hasSourceMap = /sourceMappingURL=/.test(html);
  const acao = optionsP.headers["access-control-allow-origin"] || h["access-control-allow-origin"] || "";
  const acac = optionsP.headers["access-control-allow-credentials"] || h["access-control-allow-credentials"] || "";
  const corsBad = acao === "*" && /true/i.test(acac);
  const cacheCtl = h["cache-control"] || "";
  const links = [...html.matchAll(/href=["']([^"']+)["']/gi)].map(m=>m[1].toLowerCase());
  const hasTerms = links.some(l=>/terms|conditions/.test(l));
  const hasCookiePolicy = links.some(l=>/cookie/.test(l)) || /cookie policy/i.test(html);
  const hasReject = /reject all|decline|refuse|only essential|essential only/i.test(html);
  const spf = spfD.answers.find(a=>/v=spf1/i.test(a)) || "";
  const dmarc = dmarcD.answers.find(a=>/v=DMARC1/i.test(a)) || "";
  const httpRedirectsHttps = /^https:/i.test(httpP.finalUrl);

  const checks = [];
  const check = (id, weight, severity, title, ok, plain, fix, gdpr, evidence="") =>
    checks.push({ id, weight, severity, title, ok, plain, fix, gdpr, evidence });

  check("https", 8, "critical", "HTTPS encryption", https,
    https ? "The site is served over an encrypted connection." : "Visitors send data over an unencrypted connection anyone on the network can read.",
    "Serve the site over HTTPS and redirect all HTTP traffic.", "GDPR Art. 32 — security of processing");
  check("csp", 7, "high", "Content-Security-Policy", Boolean(h["content-security-policy"]),
    h["content-security-policy"] ? "A browser policy limits which scripts can run." : "No browser policy limits which scripts can run, so injected code has free rein.",
    "Add a CSP that allowlists only the scripts you trust.", "GDPR Art. 32");
  check("hsts", 6, "high", "HSTS header", Boolean(h["strict-transport-security"]),
    h["strict-transport-security"] ? "Browsers are told to always use the encrypted connection." : "Browsers are not told to always use the encrypted connection, so a first visit can be downgraded.",
    "Add Strict-Transport-Security with a long max-age.", "GDPR Art. 32");
  check("cookies", 6, "high", "Cookie flags", badCookies.length === 0,
    cookies.length === 0 ? "No cookies were set on the homepage." :
      badCookies.length === 0 ? "Cookies carry Secure, HttpOnly and SameSite flags." :
      `${badCookies.length} cookie(s) miss Secure, HttpOnly or SameSite flags, so they can leak or be read by injected scripts.`,
    "Set Secure, HttpOnly and SameSite=Lax (or Strict) on every cookie.", "GDPR Art. 32");
  check("trackers", 6, "high", "Trackers", foundTrackers.length === 0,
    foundTrackers.length === 0 ? "No known third-party trackers detected on the homepage." :
      `Third-party tracking code detected (${foundTrackers.slice(0,3).join(", ")}). If it fires before consent, that is a direct ePrivacy/GDPR exposure.`,
    "Block trackers until the visitor accepts, and list them in your cookie policy.", "ePrivacy + GDPR Art. 6/7 — consent");
  check("clickjacking", 5, "medium", "Clickjacking protection",
    Boolean(h["x-frame-options"]) || (h["content-security-policy"]||"").includes("frame-ancestors"),
    "Another site may embed yours invisibly and trick visitors into clicking.",
    "Add X-Frame-Options or CSP frame-ancestors.", "GDPR Art. 32");
  check("privacy", 5, "high", "Privacy policy", hasPrivacy,
    hasPrivacy ? "A privacy notice is referenced from the homepage." : "No privacy notice is linked from the homepage — visitors cannot know how their data is used.",
    "Publish a privacy policy and link it in the footer.", "GDPR Art. 13/14 — transparency");
  check("consent", 5, "medium", "Consent before tracking", !needsConsent || consentMarkers,
    !needsConsent ? "Nothing on the homepage needs prior consent." :
      consentMarkers ? "A consent mechanism is present; verify trackers stay blocked until acceptance." :
      "Trackers or cookies are present with no visible consent mechanism.",
    "Show a banner with a real reject option and keep trackers blocked until acceptance.", "ePrivacy consent rules");
  check("nosniff", 3, "medium", "X-Content-Type-Options", Boolean(h["x-content-type-options"]),
    "Browsers may guess file types and execute uploads as code.",
    "Add X-Content-Type-Options: nosniff.", "GDPR Art. 32");
  check("mixed", 3, "medium", "Mixed content", !mixed,
    mixed ? "The HTTPS page loads resources over plain HTTP, weakening the encryption." : "No insecure resources loaded on the page.",
    "Load every script, style and image over HTTPS.", "GDPR Art. 32");
  check("sri", 3, "medium", "Script integrity (SRI)", noSri.length === 0,
    noSri.length === 0 ? "External scripts carry integrity checks or none are loaded." :
      `${noSri.length} external script(s) run with full page access and no tamper check.`,
    "Add Subresource Integrity hashes or self-host critical scripts.", "GDPR Art. 32");
  check("forms", 4, "high", "Form safety", !unsafeForm,
    unsafeForm ? "A form submits credentials or data without encryption." : "No unsafe form submission detected.",
    "Submit every form over HTTPS, especially login and payment forms.", "GDPR Art. 32");
  check("referrer", 2, "low", "Referrer-Policy", Boolean(h["referrer-policy"]),
    "Full page URLs can leak to third parties when visitors click away.",
    "Add Referrer-Policy: strict-origin-when-cross-origin.", "GDPR Art. 5 — data minimisation");
  check("permissions", 2, "low", "Permissions-Policy", Boolean(h["permissions-policy"]),
    "Browser features like camera and microphone are not restricted by policy.",
    "Add a Permissions-Policy that disables features you do not use.", "GDPR Art. 32");
  check("disclosure", 2, "low", "Version disclosure", !disclosure,
    disclosure ? "Software versions are exposed, helping attackers pick known exploits." : "No software version fingerprints exposed.",
    "Remove version strings from headers, assets and meta tags.", "GDPR Art. 32");
  check("securitytxt", 1, "low", "security.txt", hasSecurityTxt,
    hasSecurityTxt ? "Researchers have a published channel to report flaws." : "Researchers have no published channel to report flaws to you.",
    "Publish /.well-known/security.txt with a contact.", "GDPR Art. 32 — good practice");


  check("redirect",3,"high","HTTP to HTTPS redirect",https&&httpRedirectsHttps,
    httpRedirectsHttps?"Plain HTTP visitors are redirected to the encrypted site.":"Plain HTTP does not reliably redirect to HTTPS, leaving a downgrade path.",
    "Redirect every HTTP URL to HTTPS at the edge.","GDPR Art. 32",`http probe final: ${httpP.finalUrl||"unreachable"}`);
  check("cspquality",2,"medium","CSP quality",Boolean(csp)&&!cspWeak,
    cspWeak?"CSP allows unsafe-inline, unsafe-eval or wildcards, weakening script protection.":"No weak CSP directives detected.",
    "Remove unsafe-inline/unsafe-eval and wildcards; use nonces or hashes.","GDPR Art. 32",csp?"CSP present":"CSP absent");
  check("scripts",1,"low","Third-party script inventory",scriptHosts.length<=5,
    `${scriptHosts.length} third-party script host(s) run on the homepage${scriptHosts.length?": "+scriptHosts.slice(0,5).join(", "):""}.`,
    "Inventory, minimise and review every third-party script.","GDPR Art. 28/32",scriptHosts.slice(0,8).join(", ")||"none");
  check("secrets",4,"critical","Exposed secrets in page",secretHits.length===0,
    secretHits.length?`Secret-like pattern(s) found in public HTML: ${secretHits.join(", ")}. Values redacted.`:"No secret-like patterns found in public HTML.",
    "Rotate any exposed credential immediately and move secrets server-side.","GDPR Art. 32",secretHits.join(", ")||"none (values never shown)");
  check("sourcemap",2,"medium","Source maps exposed",!hasSourceMap,
    hasSourceMap?"Source maps are referenced publicly, exposing original source structure.":"No public source-map reference detected.",
    "Do not ship source maps to production, or restrict access.","GDPR Art. 32",hasSourceMap?"sourceMappingURL present":"absent");
  check("cors",2,"high","CORS policy",!corsBad,
    corsBad?"CORS allows any origin with credentials — a dangerous combination.":"No wildcard-with-credentials CORS detected.",
    "Allowlist exact origins; never combine * with credentials.","GDPR Art. 32",`ACAO=${acao||"none"} credentials=${acac||"none"}`);
  check("cache",1,"low","Cache-Control",Boolean(cacheCtl),
    cacheCtl?"Cache rules are declared for the homepage.":"No Cache-Control header: browsers and proxies guess how to store pages.",
    "Declare explicit cache rules; no-store for sensitive pages.","GDPR Art. 32",cacheCtl||"absent");
  check("terms",2,"medium","Terms page",hasTerms,
    hasTerms?"A terms page is linked from the homepage.":"No terms page linked from the homepage.",
    "Publish terms and link them in the footer.","GDPR Art. 13/14 transparency");
  check("cookiepolicy",2,"medium","Cookie policy",hasCookiePolicy,
    hasCookiePolicy?"A cookie policy is referenced.":"No cookie policy referenced from the homepage.",
    "Publish a cookie policy listing every cookie and purpose.","ePrivacy + GDPR Art. 13");
  check("reject",2,"medium","Reject-all consent option",!needsConsent||hasReject,
    hasReject?"A reject/essential-only option is visible.":"No visible reject-all option: consent that cannot be refused is not valid consent.",
    "Add Reject all with equal prominence to Accept.","GDPR Art. 7 — freely given consent");
  check("robots",1,"low","robots.txt",robots.status===200,
    robots.status===200?"robots.txt is published.":"No robots.txt found.",
    "Publish robots.txt and reference your sitemap.","Good practice",`status ${robots.status}`);
  check("sitemap",1,"low","Sitemap",sitemapP.status===200||/sitemap:/i.test(robots.body),
    (sitemapP.status===200||/sitemap:/i.test(robots.body))?"A sitemap is discoverable.":"No sitemap found at /sitemap.xml or in robots.txt.",
    "Publish a sitemap and reference it in robots.txt.","Good practice",`status ${sitemapP.status}`);
  check("spf",2,"medium","SPF record",Boolean(spf),
    spf?"SPF declares which servers may send mail for the domain.":"No SPF record: anyone can spoof mail from this domain more easily.",
    "Publish an SPF TXT record ending in -all.","GDPR Art. 32 — anti-spoofing",spf?"v=spf1 present":"absent");
  check("dmarc",3,"high","DMARC record",Boolean(dmarc)&&!/p=none/i.test(dmarc),
    dmarc?(/p=none/i.test(dmarc)?"DMARC exists but only monitors (p=none): spoofed mail still delivers.":"DMARC enforces a policy on spoofed mail."):"No DMARC record: spoofed mail from this domain is not policed.",
    "Publish DMARC and move to p=quarantine or p=reject.","GDPR Art. 32 — anti-spoofing",dmarc?dmarc.slice(0,60):"absent");
  check("mx",1,"low","MX records",mxD.answers.length>0,
    mxD.answers.length?"Mail exchangers are published for the domain.":"No MX records: the domain cannot receive mail (fine if intentional).",
    "Publish MX if the domain should receive mail.","Good practice",mxD.answers.slice(0,3).join("; ")||"none");
  check("caa",1,"low","CAA record",caaD.answers.length>0,
    caaD.answers.length?"CAA restricts which authorities may issue certificates.":"No CAA record: any certificate authority may issue for this domain.",
    "Publish a CAA record naming your certificate authority.","GDPR Art. 32",caaD.answers.slice(0,2).join("; ")||"none");
  check("cname",2,"high","Dangling CNAME",!cnameDangling,
    cnameDangling?"A CNAME points to a target that no longer resolves — subdomain takeover risk.":"No dangling CNAME detected for this host.",
    "Remove stale DNS records pointing at deprovisioned services.","GDPR Art. 32",cnameD.answers[0]||"no CNAME");

  const score = checks.filter(c => c.ok).reduce((a,c) => a + c.weight, 0);
  const grade = score>=90 ? "A" : score>=75 ? "B" : score>=55 ? "C" : score>=35 ? "D" : "F";
  const findings = checks.filter(c => !c.ok)
    .map(c => ({ severity: c.severity, title: c.title, plain: c.plain, fix: c.fix, gdpr: c.gdpr, points: c.weight, evidence: c.evidence }))
    .sort((a,b) => b.points - a.points);

  const result = {
    domain: final.hostname, url: finalUrl, status: res.status, https,
    score, grade, problems: findings.length, findings,
    checks: checks.map(c => ({ id: c.id, title: c.title, ok: c.ok, weight: c.weight, severity: c.severity, evidence: c.evidence })),
    checkCount: checks.length,
    scannedAt: new Date().toISOString(),
    method: "Intensive passive check: homepage, headers, cookies, scripts, legal pages, robots/sitemap, security.txt, OPTIONS/CORS, DNS SPF/DMARC/MX/CAA/CNAME. No exploitation, no brute force, no login attempts. Secret values are never shown. Scan only sites you own or are authorised to test.",
  };
  // Bound memory: drop expired entries once the cache grows.
  if (cache.size > 500) { const now = Date.now(); for (const [k, v] of cache) if (now - v.at > 60_000) cache.delete(k); }
  cache.set(key, { at: Date.now(), result });
  return result;
}
