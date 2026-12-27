import { assertPublicHost, fetchSafeOnce, isPublicUrl, publicHostname } from "./scanner";

/* VIGILA intensive passive scanner — 45 real checks.
 *
 * Ported from the Muse Space original (ts-spaces/cybersecurity-saas
 * server/src/actions.ts: fetchSite / publicProbes / legalProbes /
 * sourceMapProbes / dnsProbes / analyze). The check logic below —
 * 45 findings (37 security + 8 GDPR-specialist), weights, partial
 * credit fractions, pass/warn/fail + severity, evidence redaction,
 * score = earned/max points — is the Space logic transpiled
 * mechanically (types stripped, ctx dropped), not re-invented.
 *
 * Differences from the Space, all in the fetch layer:
 *  - Space probes went through a privileged validatedFetch handler
 *    (DoH re-check before/after, discard on DNS flip). Here every
 *    probe goes through lib/scanner.js fetchSafeOnce: public
 *    hostname + every DNS answer globally routable, per-redirect-hop
 *    re-validation, timeout, size cap. DNS-rebinding TOCTOU between
 *    the check and fetch()'s own resolution remains — see the
 *    residual note in lib/scanner.js. Never claim SSRF-proof.
 *  - The scanned host is pre-validated with assertPublicHost, so a
 *    private/unresolvable domain is refused with a specific error
 *    instead of the Space's generic "could not reach".
 *  - 60s result cache is per-instance memory (Space: scans table).
 *    Full findings stay server-side either way; routes return only
 *    the teaser (teaser45 / legacyTeaser45 below).
 *
 * No exploitation, no brute force, no login attempts, no port
 * scanning: only public responses any visitor could request, plus
 * public DNS records. Secret values, cookie values and comment text
 * are never reported — only type, count and public names. */

/* One probe through the SSRF protections; null on any refusal,
 * network error or timeout (same contract as the Space handler). */
async function validatedFetch(urlString, timeoutMs, maxBytes, opts) {
  try {
    const r = await fetchSafeOnce(urlString, {
      ms: timeoutMs, cap: maxBytes,
      method: opts?.method ?? "GET", headers: opts?.headers ?? {},
    });
    return { status: r.status, headers: r.headers, body: r.body };
  } catch {
    return null;
  }
}

async function fetchSite(host) {
    const started = Date.now();
    let current = `https://${host}/`;
    let downgraded = false;
    const chain = [];
    for (let hop = 0; hop <= 3; hop++) {
        const res = await validatedFetch(current, 8000, 512 * 1024);
        if (!res) {
            if (hop === 0 && current.startsWith("https://")) {
                current = `http://${host}/`;
                downgraded = true;
                continue;
            }
            return null;
        }
        chain.push({ url: current, status: res.status });
        if (res.status >= 300 && res.status < 400) {
            const loc = res.headers.get("location");
            if (!loc || hop === 3) {
                return { finalUrl: current, status: res.status, headers: res.headers, html: "", ms: Date.now() - started, https: current.startsWith("https://"), downgraded, chain };
            }
            let next;
            try {
                next = new URL(loc, current);
            }
            catch {
                return null;
            }
            if (next.protocol !== "https:" && next.protocol !== "http:")
                return null;
            if (!isPublicUrl(next))
                return null;
            if (current.startsWith("https://") && next.protocol === "http:")
                downgraded = true;
            current = next.toString();
            continue;
        }
        return {
            finalUrl: current,
            status: res.status,
            headers: res.headers,
            html: res.body,
            ms: Date.now() - started,
            https: current.startsWith("https://"),
            downgraded,
            chain,
        };
    }
    return null;
}
async function hasSecurityTxt(host) {
    for (const path of ["/.well-known/security.txt", "/security.txt"]) {
        let current = `https://${host}${path}`;
        for (let hop = 0; hop <= 2; hop++) {
            const res = await validatedFetch(current, 3500, 8192);
            if (!res)
                break;
            if (res.status >= 300 && res.status < 400) {
                const loc = res.headers.get("location");
                if (!loc || hop === 2)
                    break;
                try {
                    current = new URL(loc, current).toString();
                }
                catch {
                    break;
                }
                continue;
            }
            if (res.status < 200 || res.status >= 300)
                break;
            if (/^contact:/im.test(res.body))
                return true;
            break;
        }
    }
    return false;
}
async function dohQuery(name, type) {
    const urls = [
        `https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,
        `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
    ];
    for (const url of urls) {
        try {
            const controller = new AbortController();
            const timer = setTimeout(() => controller.abort(), 3000);
            const res = await fetch(url, {
                signal: controller.signal,
                headers: { accept: "application/dns-json" },
            }).finally(() => clearTimeout(timer));
            if (!res.ok)
                continue;
            const body = (await res.json());
            if (body.Status !== 0 && body.Status !== 3)
                continue;
            return body.Answer ?? [];
        }
        catch {
            continue;
        }
    }
    return null;
}
function txtRecords(answers) {
    if (!answers)
        return [];
    return answers
        .filter((a) => a.type === 16)
        .map((a) => a.data.replace(/"\s+"/g, "").replace(/^"|"$/g, "").trim());
}
const TAKEOVER_SUFFIXES = [
    "github.io", "herokuapp.com", "s3.amazonaws.com", "azurewebsites.net",
    "cloudfront.net", "fastly.net", "ghost.io", "bitbucket.io", "gitlab.io",
    "netlify.app", "vercel.app", "surge.sh", "pantheonsite.io", "wpengine.com",
    "myshopify.com", "tumblr.com", "wordpress.com", "webflow.io", "framer.website",
    "readthedocs.io", "elasticbeanstalk.com", "trafficmanager.net",
];
async function dnsProbes(host) {
    const bare = host.replace(/^www\./, "");
    const labels = bare.split(".");
    const registrable = labels.length > 2 ? labels.slice(-2).join(".") : bare;
    const candidates = [...new Set([bare, registrable])];
    let ok = true;
    let spf = null;
    let dmarc = null;
    let domain = bare;
    for (const candidate of candidates) {
        const [txt, dmarcTxt] = await Promise.all([
            dohQuery(candidate, "TXT"),
            dohQuery(`_dmarc.${candidate}`, "TXT"),
        ]);
        if (txt === null && dmarcTxt === null)
            ok = false;
        const foundSpf = txtRecords(txt).find((r) => /^v=spf1\b/i.test(r)) ?? null;
        const foundDmarc = txtRecords(dmarcTxt).find((r) => /^v=DMARC1\b/i.test(r)) ?? null;
        if (foundSpf && !spf) {
            spf = foundSpf;
            domain = candidate;
        }
        if (foundDmarc && !dmarc) {
            dmarc = foundDmarc;
            if (!spf)
                domain = candidate;
        }
        if (spf && dmarc)
            break;
    }
    const [mxAnswers, caaAnswers] = await Promise.all([
        dohQuery(domain, "MX"),
        dohQuery(domain, "CAA"),
    ]);
    if (mxAnswers === null && caaAnswers === null)
        ok = false;
    const mx = (mxAnswers ?? []).filter((a) => a.type === 15).map((a) => a.data.trim());
    const caa = (caaAnswers ?? []).filter((a) => a.type === 257).map((a) => a.data.trim());
    let cname = null;
    const cnameNames = [...new Set([host, host.startsWith("www.") ? bare : `www.${bare}`])];
    for (const name of cnameNames) {
        const answers = await dohQuery(name, "CNAME");
        const target = answers?.find((a) => a.type === 5)?.data.replace(/\.$/, "").toLowerCase();
        if (!target || target === name)
            continue;
        const [aRec, aaaaRec] = await Promise.all([dohQuery(target, "A"), dohQuery(target, "AAAA")]);
        const resolves = (aRec ?? []).some((a) => a.type === 1) || (aaaaRec ?? []).some((a) => a.type === 28);
        const knownService = TAKEOVER_SUFFIXES.some((s) => target === s || target.endsWith(`.${s}`));
        const entry = { name, target, dangling: !resolves && aRec !== null && aaaaRec !== null, knownService };
        if (!cname || (entry.dangling && !cname.dangling))
            cname = entry;
        if (entry.dangling)
            break;
    }
    return { domain, ok, spf, dmarc, mx, caa, cname };
}
const PROBE_ORIGIN = "https://vigila-cors-check.example.com";
async function publicProbes(host) {
    const bare = host.replace(/^www\./, "");
    const wwwApplicable = host.startsWith("www.") || bare.split(".").length === 2;
    const alternate = wwwApplicable ? (host.startsWith("www.") ? bare : `www.${bare}`) : null;
    const [securityTxt, robotsRes, httpRes, optionsRes, wwwRes, dns] = await Promise.all([
        hasSecurityTxt(host),
        validatedFetch(`https://${host}/robots.txt`, 3500, 32768),
        validatedFetch(`http://${host}/`, 3500, 4096),
        validatedFetch(`https://${host}/`, 3500, 4096, {
            method: "OPTIONS",
            headers: { origin: PROBE_ORIGIN, "access-control-request-method": "GET" },
        }),
        alternate ? validatedFetch(`https://${alternate}/`, 3500, 4096) : Promise.resolve(null),
        dnsProbes(host),
    ]);
    return {
        securityTxt,
        robots: { status: robotsRes?.status ?? null, body: robotsRes?.body ?? "" },
        httpProbe: { status: httpRes?.status ?? null, location: httpRes?.headers.get("location") ?? null },
        options: {
            status: optionsRes?.status ?? null,
            allow: optionsRes?.headers.get("allow") ?? optionsRes?.headers.get("access-control-allow-methods") ?? null,
            acao: optionsRes?.headers.get("access-control-allow-origin") ?? null,
            acac: optionsRes?.headers.get("access-control-allow-credentials") ?? null,
        },
        wwwProbe: {
            applicable: wwwApplicable,
            alternate,
            status: wwwRes?.status ?? null,
            location: wwwRes?.headers.get("location") ?? null,
        },
        dns,
    };
}
async function legalProbes(html, finalUrl) {
    const links = [];
    const re = /<a\b[^>]*\bhref\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
    let m;
    while ((m = re.exec(html)) !== null && links.length < 300) {
        links.push({ href: m[1] ?? "", text: (m[2] ?? "").replace(/<[^>]+>/g, " ").trim() });
    }
    const find = (pattern) => {
        for (const link of links) {
            if (!pattern.test(`${link.href} ${link.text}`))
                continue;
            try {
                const u = new URL(link.href, finalUrl);
                if (u.protocol !== "https:" && u.protocol !== "http:")
                    continue;
                return u.toString();
            }
            catch {
                continue;
            }
        }
        return null;
    };
    const verify = async (url, readBody = false) => {
        if (!url)
            return null;
        const res = await validatedFetch(url, 4500, readBody ? 128 * 1024 : 2048);
        return { url, status: res?.status ?? null, body: readBody ? (res?.body ?? "") : "" };
    };
    const [privacy, terms, cookie] = await Promise.all([
        verify(find(/privacy|informativa|datenschutz/i), true),
        verify(find(/\bterms\b|termini|condizioni|conditions|impressum|legal-notice/i)),
        verify(find(/cookie[-_ ]?(policy|notice)|politica.*cookie/i), true),
    ]);
    const toText = (body) => body
        .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
        .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 60_000);
    return {
        privacy: privacy ? { url: privacy.url, status: privacy.status } : null,
        terms: terms ? { url: terms.url, status: terms.status } : null,
        cookie: cookie ? { url: cookie.url, status: cookie.status } : null,
        privacyText: privacy && privacy.status !== null && privacy.status < 400 ? toText(privacy.body) : "",
        cookieText: cookie && cookie.status !== null && cookie.status < 400 ? toText(cookie.body) : "",
    };
}
async function sourceMapProbes(html, finalUrl) {
    const inline = /sourceMappingURL\s*=\s*data:/i.test(html);
    const named = /sourceMappingURL\s*=\s*([^\s"'*]+)/i.exec(html)?.[1] ?? null;
    let finalHost = "";
    try {
        finalHost = new URL(finalUrl).hostname;
    }
    catch { /* keep empty */ }
    const scriptSrcs = [...html.matchAll(/<script\b[^>]*\bsrc\s*=\s*["']([^"']+)["']/gi)]
        .map((s) => s[1] ?? "")
        .filter(Boolean);
    const candidates = [];
    for (const src of scriptSrcs) {
        if (candidates.length >= 3)
            break;
        try {
            const u = new URL(src, finalUrl);
            if (u.hostname !== finalHost)
                continue;
            if (!/\.m?js$/i.test(u.pathname))
                continue;
            candidates.push(`${u.origin}${u.pathname}.map`);
        }
        catch {
            continue;
        }
    }
    const results = await Promise.all(candidates.map(async (url) => {
        const res = await validatedFetch(url, 3500, 16384);
        const exposed = res !== null && res.status >= 200 && res.status < 300 &&
            /"sources"\s*:|"mappings"\s*:/.test(res.body);
        return { url, exposed, withSources: exposed && /"sourcesContent"\s*:/.test(res.body) };
    }));
    const exposed = results.filter((r) => r.exposed).map((r) => {
        try {
            return new URL(r.url).pathname.split("/").pop() ?? r.url;
        }
        catch {
            return r.url;
        }
    });
    if (named && !named.startsWith("data:") && exposed.length === 0) {
        exposed.push(named.split("/").pop() ?? named);
    }
    return {
        exposed,
        withSources: results.some((r) => r.withSources),
        inline,
        checked: candidates.length,
    };
}
const TRACKERS = [
    { name: "Google Analytics", pattern: /googletagmanager\.com\/gtag|google-analytics\.com|gtag\(/i },
    { name: "Google Tag Manager", pattern: /googletagmanager\.com\/gtm/i },
    { name: "Meta Pixel", pattern: /connect\.facebook\.net|fbq\(/i },
    { name: "TikTok Pixel", pattern: /analytics\.tiktok\.com|ttq\./i },
    { name: "Hotjar (session recording)", pattern: /static\.hotjar\.com|hj\(/i, replay: true },
    { name: "Microsoft Clarity (session recording)", pattern: /clarity\.ms/i, replay: true },
    { name: "LinkedIn Insight", pattern: /snap\.licdn\.com/i },
    { name: "HubSpot", pattern: /js\.hs-scripts\.com|js\.hubspot\.com/i },
    { name: "Intercom", pattern: /widget\.intercom\.io|intercomcdn\.com/i },
    { name: "Crisp", pattern: /client\.crisp\.chat/i },
    { name: "Segment", pattern: /cdn\.segment\.com/i },
    { name: "Amplitude", pattern: /cdn\.amplitude\.com/i },
    { name: "Mixpanel", pattern: /cdn\.mxpnl\.com|mixpanel\.com\/lib/i },
    { name: "Matomo", pattern: /matomo\.js|piwik\.js/i },
    { name: "Yandex Metrika", pattern: /mc\.yandex\.ru/i },
    { name: "Adobe Analytics", pattern: /assets\.adobedtm\.com|omtrdc\.net/i },
    { name: "FullStory (session recording)", pattern: /fullstory\.com\/s\/fs|edge\.fullstory\.com/i, replay: true },
    { name: "LogRocket (session recording)", pattern: /cdn\.logrocket\.io|cdn\.lr-ingest\.io/i, replay: true },
    { name: "Sentry", pattern: /browser\.sentry-cdn\.com|js\.sentry-cdn\.com/i },
    { name: "Pinterest Tag", pattern: /s\.pinimg\.com\/ct/i },
    { name: "Snap Pixel", pattern: /sc-static\.net\/scevent/i },
    { name: "X (Twitter) Pixel", pattern: /static\.ads-twitter\.com/i },
];
const CONSENT_MARKERS = /cookiebot|iubenda|onetrust|cookieyes|complianz|borlabs|termly|usercentrics|didomi|osano|cookiehub|secureprivacy|cookie[-_ ]?(banner|consent|notice)|consenso cookie/i;
const trunc = (s, n = 150) => (s.length > n ? `${s.slice(0, n)}…` : s);
/* 45 weighted passive checks (37 security + 8 GDPR-specialist). Weights are relative importance points;
 * the score is earned points as a percentage of the maximum, so the
 * calibration stays transparent when checks are added. Evidence is
 * always redacted: secret values, cookie values and comment text are
 * never reported — only the type, count and public names. */
function analyze(host, site, probes) {
    const h = site.headers;
    const html = site.html;
    const findings = [];
    let earned = 0;
    let maxPoints = 0;
    const add = (points, fraction, f) => {
        earned += points * Math.max(0, Math.min(1, fraction));
        maxPoints += points;
        findings.push(f);
    };
    let finalHost = host;
    try {
        finalHost = new URL(site.finalUrl).hostname;
    }
    catch { /* keep host */ }
    /* --- Encryption & routing --- */
    if (site.https && !site.downgraded) {
        add(8, 1, { id: "https", category: "Encryption", title: "Encrypted HTTPS connection", status: "pass", severity: "ok", detail: "Your site answers over HTTPS: data between visitor and site travels encrypted.", evidence: `Final URL ${site.finalUrl} (HTTP ${site.status})`, fix: "Keep the certificate renewed and redirect all HTTP traffic to HTTPS.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else {
        add(8, 0, { id: "https", category: "Encryption", title: "HTTPS missing or not enforced", status: "fail", severity: "critical", detail: "Your site is reachable without encryption: passwords and form data can be read in plain text on the network. AI site builders often leave this half-configured.", evidence: `Final URL ${site.finalUrl}${site.downgraded ? " — reached after an HTTPS→HTTP downgrade" : ""}`, fix: "Install a TLS certificate (free options exist) and force a permanent HTTP-to-HTTPS redirect.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    // Redirect chain: plain HTTP must bounce to HTTPS, chain stays short.
    const chainText = site.chain.map((c) => `${c.url} → ${c.status}`).join(" · ");
    const httpLoc = probes.httpProbe.location ?? "";
    if (probes.httpProbe.status !== null && probes.httpProbe.status >= 300 && probes.httpProbe.status < 400 && /^https:/i.test(httpLoc)) {
        add(4, site.chain.length <= 3 ? 1 : 0.7, { id: "redirect", category: "Encryption", title: "HTTP redirects to HTTPS", status: "pass", severity: "ok", detail: "Visitors who type the plain http:// address are sent to the encrypted version.", evidence: trunc(`http://${host}/ → ${probes.httpProbe.status} ${httpLoc} · chain: ${chainText}`), fix: "Keep the redirect permanent (301/308) and the chain to one hop.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else if (probes.httpProbe.status !== null && probes.httpProbe.status >= 200 && probes.httpProbe.status < 300) {
        add(4, 0, { id: "redirect", category: "Encryption", title: "Site also served over plain HTTP", status: "fail", severity: "high", detail: "The unencrypted http:// version answers with real content instead of redirecting: anyone on the network can read or alter that traffic, and visitors may land there from old links.", evidence: `http://${host}/ → HTTP ${probes.httpProbe.status} (no redirect to HTTPS)`, fix: "Redirect every http:// request to https:// with a permanent 301/308 at the server or CDN.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else if (probes.httpProbe.status === null) {
        add(4, 0.6, { id: "redirect", category: "Encryption", title: "HTTP redirect could not be verified", status: "warn", severity: "low", detail: "The plain http:// address did not answer our check. HTTPS works, but confirm old http:// links land on the encrypted site, not an error or a copy.", evidence: `http://${host}/ did not answer · chain: ${trunc(chainText)}`, fix: "Make http:// answer with a permanent redirect to https://.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else {
        add(4, 0.3, { id: "redirect", category: "Encryption", title: "HTTP redirect does not land on HTTPS", status: "warn", severity: "medium", detail: "The http:// address redirects somewhere that is not the encrypted version of this site — visitors can end up on an unencrypted or unexpected page.", evidence: trunc(`http://${host}/ → ${probes.httpProbe.status} ${httpLoc || "(no Location header)"}`), fix: "Point the http:// redirect straight at https:// on the same domain.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    // www / apex twin: one canonical host, the other redirects to it.
    const www = probes.wwwProbe;
    if (!www.applicable || !www.alternate) {
        add(2, 1, { id: "www", category: "Encryption", title: "Canonical host check not applicable", status: "pass", severity: "ok", detail: "You entered a subdomain, so there is no www/apex twin to reconcile.", evidence: `Host checked: ${host}`, fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (www.status !== null && www.status >= 300 && www.status < 400) {
        let locHost = "";
        try {
            locHost = new URL(www.location ?? "", `https://${www.alternate}/`).hostname;
        }
        catch { /* keep empty */ }
        const canonical = locHost === finalHost || locHost === host;
        add(2, canonical ? 1 : 0.6, { id: "www", category: "Encryption", title: canonical ? "www/apex twin redirects to one canonical host" : "www/apex twin redirects elsewhere", status: canonical ? "pass" : "warn", severity: canonical ? "ok" : "low", detail: canonical ? "Both spellings of your domain land on the same site, so cookies, consent and security settings apply consistently." : "The twin spelling of your domain redirects to a different host — check that is intentional and that consent and cookies behave the same there.", evidence: trunc(`https://${www.alternate}/ → ${www.status} ${www.location ?? ""}`), fix: "Pick one canonical host and permanently redirect the other to it.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (www.status !== null && www.status >= 200 && www.status < 300) {
        add(2, 0.4, { id: "www", category: "Encryption", title: "Site answers on both www and apex", status: "warn", severity: "low", detail: "Your site serves content on both spellings without redirecting. Consent choices, cookies and analytics split across two hosts, and a security fix applied to one may miss the other.", evidence: `https://${www.alternate}/ → HTTP ${www.status} (content served, no redirect)`, fix: "Choose one canonical host and 301-redirect the twin to it.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(2, 0.5, { id: "www", category: "Encryption", title: "www/apex twin does not answer", status: "warn", severity: "low", detail: "One spelling of your domain does not answer over HTTPS. Visitors who type it get an error — or worse, someone else could claim the dangling DNS record.", evidence: `https://${www.alternate}/ → ${www.status === null ? "no answer" : `HTTP ${www.status}`}`, fix: "Add the twin host with a valid certificate and redirect it to the canonical domain, or remove its DNS record.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    // HSTS
    const hsts = h.get("strict-transport-security");
    const hstsAge = hsts ? Number(/max-age=\s*(\d+)/i.exec(hsts)?.[1] ?? 0) : 0;
    if (hsts && hstsAge >= 31536000) {
        add(5, 1, { id: "hsts", category: "Encryption", title: "HSTS active (1 year+)", status: "pass", severity: "ok", detail: "Browsers are instructed to always use HTTPS for this domain.", evidence: trunc(`Strict-Transport-Security: ${hsts}`), fix: /includesubdomains/i.test(hsts) ? "Consider preload once every subdomain runs HTTPS." : "Add includeSubDomains once every subdomain runs HTTPS.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (hsts && hstsAge >= 15552000) {
        add(5, 0.85, { id: "hsts", category: "Encryption", title: "HSTS active", status: "pass", severity: "ok", detail: "Browsers are instructed to always use HTTPS for this domain.", evidence: trunc(`Strict-Transport-Security: ${hsts}`), fix: "Raise max-age to 31536000 and add includeSubDomains once every subdomain runs HTTPS.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (hsts) {
        add(5, 0.5, { id: "hsts", category: "Encryption", title: "Weak HSTS", status: "warn", severity: "medium", detail: "HSTS is present but short-lived: the protection expires quickly.", evidence: trunc(`Strict-Transport-Security: ${hsts}`), fix: "Set Strict-Transport-Security with a max-age of at least 15552000 (6 months).", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(5, 0, { id: "hsts", category: "Encryption", title: "HSTS missing", status: "fail", severity: "high", detail: "Without HSTS, an attacker on the network can push visitors onto the unencrypted version of your site (downgrade attack).", evidence: "No Strict-Transport-Security header on the homepage response", fix: "Add the header Strict-Transport-Security: max-age=31536000; includeSubDomains.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    /* --- Browser security headers --- */
    const csp = h.get("content-security-policy");
    const cspDepth = ["base-uri", "form-action", "object-src", "frame-ancestors"]
        .filter((d) => !(csp ?? "").toLowerCase().includes(d));
    if (csp && !/unsafe-inline|unsafe-eval/i.test(csp)) {
        add(7, cspDepth.length === 0 ? 1 : 0.85, { id: "csp", category: "Headers", title: "Content-Security-Policy present", status: "pass", severity: "ok", detail: `A restrictive CSP limits which scripts can run: it cuts the risk of XSS (code injection).${cspDepth.length ? ` Depth gaps remain: no ${cspDepth.join(", ")} directive.` : ""}`, evidence: trunc(`Content-Security-Policy: ${csp}`), fix: cspDepth.length ? `Add ${cspDepth.join(", ")} directives to close the remaining injection paths.` : "Keep the policy updated whenever you add an external service.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else if (csp) {
        add(7, 0.4, { id: "csp", category: "Headers", title: "CSP present but permissive", status: "warn", severity: "medium", detail: "Your CSP allows 'unsafe-inline' or 'unsafe-eval': an injected script can still run in your visitors' browsers. AI-generated code leans on inline scripts, which is how this happens.", evidence: trunc(`Content-Security-Policy: ${csp}`), fix: "Remove unsafe-inline/unsafe-eval using nonces or hashes for legitimate scripts.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else {
        add(7, 0, { id: "csp", category: "Headers", title: "Content-Security-Policy missing", status: "fail", severity: "high", detail: "No limit on which scripts can run: if an attacker injects code (XSS), they can steal sessions and customer data. This is one of the most common gaps in AI-built sites.", evidence: "No Content-Security-Policy header on the homepage response", fix: "Define a restrictive Content-Security-Policy, starting from default-src 'self'.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    const xfo = h.get("x-frame-options");
    const frameAncestors = csp ? /frame-ancestors/i.test(csp) : false;
    if ((xfo && /deny|sameorigin/i.test(xfo)) || frameAncestors) {
        add(3, 1, { id: "frames", category: "Headers", title: "Clickjacking protection", status: "pass", severity: "ok", detail: "Other sites cannot frame your pages to trick visitors into hidden clicks.", evidence: trunc(xfo ? `X-Frame-Options: ${xfo}` : "CSP frame-ancestors directive present"), fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(3, 0, { id: "frames", category: "Headers", title: "Clickjacking possible", status: "fail", severity: "medium", detail: "Other sites can frame your pages and trick visitors into clicking hidden actions (confirmations, payments, account changes).", evidence: "No X-Frame-Options header and no CSP frame-ancestors directive", fix: "Add X-Frame-Options: SAMEORIGIN or frame-ancestors 'self' in your CSP.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    if ((h.get("x-content-type-options") ?? "").toLowerCase().includes("nosniff")) {
        add(2, 1, { id: "nosniff", category: "Headers", title: "X-Content-Type-Options active", status: "pass", severity: "ok", detail: "Browsers cannot reinterpret uploaded files as executable code.", evidence: "X-Content-Type-Options: nosniff", fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(2, 0, { id: "nosniff", category: "Headers", title: "X-Content-Type-Options missing", status: "fail", severity: "medium", detail: "A file uploaded by a user could be interpreted by the browser as script or HTML.", evidence: "No X-Content-Type-Options: nosniff header", fix: "Add the header X-Content-Type-Options: nosniff.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    const referrer = h.get("referrer-policy");
    if (referrer && !/unsafe-url/i.test(referrer)) {
        add(2, 1, { id: "referrer", category: "Headers", title: "Referrer-Policy set", status: "pass", severity: "ok", detail: "Your page URLs are not exposed in full to external sites.", evidence: trunc(`Referrer-Policy: ${referrer}`), fix: "No action needed.", gdpr: "GDPR Art. 5 — data minimisation" });
    }
    else {
        add(2, 0, { id: "referrer", category: "Headers", title: referrer ? "Referrer-Policy leaks full URLs" : "Referrer-Policy missing", status: "warn", severity: "low", detail: "Full URLs (which can contain personal data) may leak to third-party sites.", evidence: referrer ? trunc(`Referrer-Policy: ${referrer}`) : "No Referrer-Policy header", fix: "Add Referrer-Policy: strict-origin-when-cross-origin.", gdpr: "GDPR Art. 5 — data minimisation" });
    }
    const permissions = h.get("permissions-policy") || h.get("feature-policy");
    if (permissions) {
        add(1, 1, { id: "permissions", category: "Headers", title: "Permissions-Policy present", status: "pass", severity: "ok", detail: "Camera, microphone and geolocation are restricted for embedded content.", evidence: trunc(`Permissions-Policy: ${permissions}`), fix: "No action needed.", gdpr: "GDPR Art. 25 — privacy by design" });
    }
    else {
        add(1, 0, { id: "permissions", category: "Headers", title: "Permissions-Policy missing", status: "warn", severity: "low", detail: "Embedded third-party content could access camera, microphone or location without declared limits.", evidence: "No Permissions-Policy header", fix: "Add Permissions-Policy: camera=(), microphone=(), geolocation=().", gdpr: "GDPR Art. 25 — privacy by design" });
    }
    const coop = h.get("cross-origin-opener-policy");
    const corp = h.get("cross-origin-resource-policy");
    if (coop && /same-origin/i.test(coop)) {
        add(2, 1, { id: "cross-origin", category: "Headers", title: "Cross-origin isolation headers set", status: "pass", severity: "ok", detail: "Other sites cannot keep a scripting handle on your windows or freely embed your resources.", evidence: trunc(`Cross-Origin-Opener-Policy: ${coop}${corp ? ` · Cross-Origin-Resource-Policy: ${corp}` : ""}`), fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(2, corp ? 0.5 : 0, { id: "cross-origin", category: "Headers", title: "Cross-Origin-Opener-Policy missing", status: "warn", severity: "low", detail: "Without COOP, a malicious page that opens yours keeps a window reference it can abuse for tab-nabbing and timing side channels.", evidence: coop ? trunc(`Cross-Origin-Opener-Policy: ${coop}`) : "No Cross-Origin-Opener-Policy header", fix: "Add Cross-Origin-Opener-Policy: same-origin (or same-origin-allow-popups if you use OAuth popups).", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    // CORS: homepage + OPTIONS preflight with a foreign Origin.
    const acao = probes.options.acao ?? h.get("access-control-allow-origin");
    const acac = (probes.options.acac ?? h.get("access-control-allow-credentials") ?? "").toLowerCase() === "true";
    if (acao && acao === PROBE_ORIGIN && acac) {
        add(5, 0, { id: "cors", category: "Headers", title: "CORS reflects any origin with credentials", status: "fail", severity: "critical", detail: "Your server told a foreign website it may read responses with the visitor's cookies attached. Any site a logged-in user visits could read their account data through the browser.", evidence: `Access-Control-Allow-Origin reflected our probe origin · Allow-Credentials: true`, fix: "Allowlist exact trusted origins; never reflect arbitrary Origin values, especially with credentials.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (acao && acao === PROBE_ORIGIN) {
        add(5, 0.2, { id: "cors", category: "Headers", title: "CORS reflects any origin", status: "fail", severity: "high", detail: "Your server mirrors back whatever Origin a foreign site sends, so any website can read your responses cross-origin.", evidence: "Access-Control-Allow-Origin reflected our probe origin", fix: "Allowlist exact trusted origins instead of reflecting the request Origin.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (acao === "*" && acac) {
        add(5, 0.2, { id: "cors", category: "Headers", title: "CORS wildcard combined with credentials", status: "fail", severity: "high", detail: "Access-Control-Allow-Origin: * together with credentials is an invalid, dangerous combination that signals a misconfigured CORS layer.", evidence: "Access-Control-Allow-Origin: * · Allow-Credentials: true", fix: "Replace the wildcard with an explicit origin allowlist when credentials are involved.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (acao === "*") {
        add(5, 0.6, { id: "cors", category: "Headers", title: "CORS open to every origin (*)", status: "warn", severity: "medium", detail: "Any website can read this response cross-origin. Fine for a deliberately public API, rarely right for a website homepage — and a sign the same setting may cover private endpoints.", evidence: "Access-Control-Allow-Origin: *", fix: "Restrict CORS to the origins that actually need it; remove it from HTML pages.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else {
        add(5, 1, { id: "cors", category: "Headers", title: "CORS not open to foreign origins", status: "pass", severity: "ok", detail: "A foreign Origin was not granted cross-origin read access.", evidence: acao ? trunc(`Access-Control-Allow-Origin: ${acao}`) : "No Access-Control-Allow-Origin granted to our probe origin", fix: "No action needed.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    // Cache safety when cookies are set.
    const setCookies = typeof h.getSetCookie === "function" ? h.getSetCookie() : (h.get("set-cookie") ? [h.get("set-cookie")] : []);
    const cacheControl = (h.get("cache-control") ?? "").toLowerCase();
    if (setCookies.length > 0 && /(^|,)\s*(public|s-maxage)/.test(cacheControl) && !/private|no-store|no-cache/.test(cacheControl)) {
        add(3, 0, { id: "cache", category: "Headers", title: "Page with cookies is shared-cacheable", status: "fail", severity: "high", detail: "The homepage sets cookies yet allows shared caches (CDNs, proxies) to store it. Personalised or session-bearing responses can be served to the next visitor.", evidence: trunc(`Cache-Control: ${h.get("cache-control")} · ${setCookies.length} cookie(s) set`), fix: "Send Cache-Control: private, no-store on any response that sets cookies or shows personal data.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (!cacheControl) {
        add(3, 0.5, { id: "cache", category: "Headers", title: "No Cache-Control header", status: "warn", severity: "low", detail: "Without explicit cache rules, browsers and proxies guess — personalised pages can linger in shared caches longer than intended.", evidence: "No Cache-Control header on the homepage response", fix: "Set explicit Cache-Control: public assets long-lived, HTML short or private, personal data no-store.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else {
        add(3, 1, { id: "cache", category: "Headers", title: "Cache rules declared", status: "pass", severity: "ok", detail: "The homepage declares how it may be cached.", evidence: trunc(`Cache-Control: ${h.get("cache-control")}`), fix: "Keep personalised and logged-in responses on private, no-store.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    // Modern delivery signals: compression + HTTP/2/3 advertisement.
    const encoding = (h.get("content-encoding") ?? "").toLowerCase();
    const altSvc = h.get("alt-svc") ?? "";
    const compressed = /\b(br|gzip|zstd|deflate)\b/.test(encoding);
    const modernProto = /h3|h2/.test(altSvc);
    if (compressed && modernProto) {
        add(1, 1, { id: "delivery", category: "Delivery", title: "Compressed, modern protocol advertised", status: "pass", severity: "ok", detail: "Responses are compressed and the server advertises HTTP/2 or HTTP/3, which also gets visitors onto encrypted, multiplexed connections faster.", evidence: trunc(`Content-Encoding: ${encoding} · Alt-Svc: ${altSvc}`), fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(1, compressed || modernProto ? 0.6 : 0.2, { id: "delivery", category: "Delivery", title: compressed ? "No HTTP/2/3 signal" : "Homepage not compressed", status: "warn", severity: "low", detail: compressed ? "Compression is on, but the server does not advertise HTTP/2/3 — visitors may stay on slower, older connections." : "The homepage was served uncompressed despite our browser offering gzip/Brotli: slower for visitors and a sign the delivery layer was never tuned.", evidence: `Content-Encoding: ${encoding || "(none)"} · Alt-Svc: ${altSvc || "(none)"}`, fix: "Enable Brotli/gzip compression and HTTP/2 (or HTTP/3) at the server or CDN.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    // HTTP methods advertised by OPTIONS.
    const allow = (probes.options.allow ?? "").toUpperCase();
    const dangerous = ["TRACE", "TRACK"].filter((mth) => new RegExp(`\\b${mth}\\b`).test(allow));
    const writeMethods = ["PUT", "DELETE", "PATCH"].filter((mth) => new RegExp(`\\b${mth}\\b`).test(allow));
    if (dangerous.length > 0) {
        add(3, 0, { id: "methods", category: "Headers", title: `Dangerous HTTP methods enabled (${dangerous.join(", ")})`, status: "fail", severity: "high", detail: "TRACE/TRACK echo request headers back and have been used to steal cookies that JavaScript cannot read (cross-site tracing).", evidence: trunc(`OPTIONS Allow: ${probes.options.allow}`), fix: "Disable TRACE and TRACK at the server; only advertise the methods the site uses.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (writeMethods.length > 0) {
        add(3, 0.5, { id: "methods", category: "Headers", title: `Write methods advertised (${writeMethods.join(", ")})`, status: "warn", severity: "medium", detail: "The homepage advertises methods that modify or delete resources. On a public page that usually means an API surface exposed wider than intended.", evidence: trunc(`OPTIONS Allow: ${probes.options.allow}`), fix: "Restrict PUT/DELETE/PATCH to authenticated API routes; do not advertise them on public pages.", gdpr: "GDPR Art. 32 — integrity" });
    }
    else {
        add(3, 1, { id: "methods", category: "Headers", title: "No dangerous HTTP methods advertised", status: "pass", severity: "ok", detail: "An OPTIONS request did not reveal TRACE, PUT or DELETE on the homepage.", evidence: probes.options.allow ? trunc(`OPTIONS Allow: ${probes.options.allow}`) : "OPTIONS answered without an Allow header", fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    /* --- Cookies, per cookie (names + missing flags only) --- */
    if (setCookies.length === 0) {
        add(6, 1, { id: "cookies", category: "Cookies & sessions", title: "No cookies set on the homepage", status: "pass", severity: "ok", detail: "The homepage sets no cookies on first visit: a good starting point for consent.", evidence: "No Set-Cookie header on the homepage response", fix: "Check inner pages and the logged-in area too.", gdpr: "GDPR Art. 5 & 7 — consent" });
    }
    else {
        const perCookie = setCookies.map((c) => {
            const name = (c.split("=")[0] ?? "cookie").trim();
            const missing = [
                /;\s*secure/i.test(c) ? null : "Secure",
                /;\s*httponly/i.test(c) ? null : "HttpOnly",
                /;\s*samesite/i.test(c) ? null : "SameSite",
            ].filter(Boolean);
            const maxAge = Number(/;\s*max-age=\s*(\d+)/i.exec(c)?.[1] ?? 0);
            const longLived = maxAge > 400 * 24 * 3600;
            return { name, missing, longLived };
        });
        const bad = perCookie.filter((c) => c.missing.length > 0);
        const longLived = perCookie.filter((c) => c.longLived);
        const evidence = trunc(perCookie.map((c) => `${c.name}${c.missing.length ? ` (missing ${c.missing.join("+")})` : " (protected)"}${c.longLived ? " (>400 days)" : ""}`).join(" · "));
        if (bad.length === 0 && longLived.length === 0) {
            add(6, 1, { id: "cookies", category: "Cookies & sessions", title: "Cookies protected", status: "pass", severity: "ok", detail: `All ${setCookies.length} cookies set use Secure, HttpOnly and SameSite.`, evidence, fix: "No action needed.", gdpr: "GDPR Art. 32 — security of processing" });
        }
        else if (bad.length === 0) {
            add(6, 0.8, { id: "cookies", category: "Cookies & sessions", title: "Cookies protected but very long-lived", status: "warn", severity: "low", detail: `${longLived.length} cookie(s) live longer than 400 days — beyond what browsers and consent rules expect, and longer than the data is needed.`, evidence, fix: "Cap cookie lifetimes at what the purpose needs (and under 400 days).", gdpr: "GDPR Art. 5 — storage limitation" });
        }
        else {
            add(6, 0.3, { id: "cookies", category: "Cookies & sessions", title: "Cookies without full protection", status: "fail", severity: "high", detail: `${bad.length} of ${setCookies.length} cookies lack Secure, HttpOnly or SameSite: sessions can be stolen or abused by other sites (CSRF).`, evidence, fix: "Set Secure, HttpOnly and SameSite=Lax (or Strict) on every session cookie.", gdpr: "GDPR Art. 32 — security of processing" });
        }
    }
    /* --- Technology exposure --- */
    const server = h.get("server");
    const powered = h.get("x-powered-by");
    const generator = /<meta[^>]+name=["']generator["'][^>]+content=["']([^"']+)["']/i.exec(html)?.[1]
        ?? /<meta[^>]+content=["']([^"']+)["'][^>]+name=["']generator["']/i.exec(html)?.[1];
    const generatorVersion = generator ? /\d+\.\d+/.test(generator) : false;
    const wpSignal = /wp-content|wp-includes/i.test(html);
    const disclosesVersion = (server ? /\d+\.\d+/.test(server) : false) || Boolean(powered) || generatorVersion;
    if (!disclosesVersion) {
        add(2, 1, { id: "disclosure", category: "Exposure", title: "Technology not exposed", status: "pass", severity: "ok", detail: "Your server does not announce exact software versions: less information for attackers hunting known flaws.", evidence: trunc(`Server: ${server ?? "(none)"}${wpSignal ? " · WordPress asset paths visible" : ""}`), fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        const exposed = powered ?? (generatorVersion ? generator : server);
        add(2, 0, { id: "disclosure", category: "Exposure", title: "Software version exposed", status: "warn", severity: "low", detail: `Your site announces its technology${exposed ? ` (${exposed})` : ""}: attackers know exactly which known flaws to try.`, evidence: trunc(`Server: ${server ?? "(none)"}${powered ? ` · X-Powered-By: ${powered}` : ""}${generator ? ` · generator: ${generator}` : ""}${wpSignal ? " · WordPress asset paths visible" : ""}`), fix: "Hide or generalise the Server and X-Powered-By headers and remove the generator meta tag.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    // Outdated front-end libraries fingerprinted from public file names.
    const libChecks = [
        { name: "jQuery", pattern: /jquery[-/](\d+)\.(\d+)\.(\d+)/i, outdated: (v) => (v[0] ?? 0) < 3 || ((v[0] ?? 0) === 3 && (v[1] ?? 0) < 5), note: "versions before 3.5 carry known XSS flaws" },
        { name: "Lodash", pattern: /lodash[-/@](\d+)\.(\d+)\.(\d+)/i, outdated: (v) => (v[0] ?? 0) < 4 || ((v[0] ?? 0) === 4 && ((v[1] ?? 0) < 17 || ((v[1] ?? 0) === 17 && (v[2] ?? 0) < 21))), note: "versions before 4.17.21 carry prototype-pollution flaws" },
        { name: "Bootstrap", pattern: /bootstrap[-/](\d+)\.(\d+)\.(\d+)/i, outdated: (v) => (v[0] ?? 0) < 4, note: "Bootstrap 3 is end-of-life with known XSS flaws" },
        { name: "AngularJS", pattern: /angular(?:js)?[-/](1)\.(\d+)\.(\d+)/i, outdated: () => true, note: "AngularJS 1.x is end-of-life since 2022" },
        { name: "Moment.js", pattern: /moment[-/](\d+)\.(\d+)\.(\d+)/i, outdated: () => true, note: "Moment.js is in maintenance mode and ships known ReDoS flaws in old versions" },
    ];
    const libsFound = [];
    const libsOutdated = [];
    for (const lib of libChecks) {
        const m = lib.pattern.exec(html);
        if (!m)
            continue;
        const version = [Number(m[1]), Number(m[2]), Number(m[3])];
        libsFound.push(`${lib.name} ${version.join(".")}`);
        if (lib.outdated(version))
            libsOutdated.push(`${lib.name} ${version.join(".")} (${lib.note})`);
    }
    if (libsOutdated.length > 0) {
        add(3, 0.2, { id: "libraries", category: "Exposure", title: "Outdated JavaScript libraries", status: "warn", severity: "medium", detail: `The homepage loads library versions with publicly known flaws: ${libsOutdated.join("; ")}. Attackers fingerprint these automatically.`, evidence: trunc(`Detected: ${libsFound.join(" · ")}`), fix: "Update the libraries (or remove them) and add dependency update checks to your release pipeline.", gdpr: "GDPR Art. 32 — regular testing and evaluation" });
    }
    else {
        add(3, 1, { id: "libraries", category: "Exposure", title: "No outdated libraries fingerprinted", status: "pass", severity: "ok", detail: libsFound.length ? "The libraries we could fingerprint on the homepage are current versions." : "No known-vulnerable library versions were fingerprinted on the homepage.", evidence: libsFound.length ? trunc(`Detected: ${libsFound.join(" · ")}`) : "No jQuery/Lodash/Bootstrap/AngularJS/Moment version markers in homepage asset names", fix: "Keep dependencies updated; a full audit checks the whole bundle, not just file names.", gdpr: "GDPR Art. 32 — regular testing and evaluation" });
    }
    /* --- Third parties, embeds, scripts --- */
    // Loaded resources only (src + <link href>), not anchor links:
    // a social profile link does not load anything on the page.
    const resourceUrls = [
        ...[...html.matchAll(/\bsrc\s*=\s*["']([^"']+)["']/gi)].map((s) => s[1] ?? ""),
        ...[...html.matchAll(/<link\b[^>]*\bhref\s*=\s*["']([^"']+)["']/gi)].map((s) => s[1] ?? ""),
    ];
    const thirdPartySet = new Set();
    for (const raw of resourceUrls) {
        try {
            const u = new URL(raw, site.finalUrl);
            if (u.protocol !== "https:" && u.protocol !== "http:")
                continue;
            if (u.hostname === finalHost || u.hostname.endsWith(`.${finalHost}`))
                continue;
            thirdPartySet.add(u.hostname);
        }
        catch {
            continue;
        }
    }
    const thirdParties = [...thirdPartySet].sort();
    if (thirdParties.length <= 5) {
        add(3, 1, { id: "third-parties", category: "Trackers & consent", title: "Third-party footprint is small", status: "pass", severity: "ok", detail: `The homepage loads resources from ${thirdParties.length} external domain(s). Every one of them sees your visitors' IP addresses and must be declared.`, evidence: trunc(thirdParties.length ? thirdParties.join(" · ") : "No external resource domains on the homepage"), fix: "Keep the list short and declared in your privacy/cookie policy.", gdpr: "GDPR Art. 5 & 13 — transparency" });
    }
    else {
        add(3, thirdParties.length > 12 ? 0.3 : 0.6, { id: "third-parties", category: "Trackers & consent", title: `${thirdParties.length} third-party domains load on the homepage`, status: "warn", severity: thirdParties.length > 12 ? "medium" : "low", detail: "Every external domain receives your visitors' IP address and browser data, and each one is a supply-chain risk: if it is compromised, its code runs on your site. AI builders stack widgets without counting them.", evidence: trunc(thirdParties.join(" · "), 220), fix: "Inventory every third party, remove what you do not need, self-host fonts/scripts where possible, and declare the rest.", gdpr: "GDPR Art. 5 & 13 — transparency" });
    }
    const iframeTags = html.match(/<iframe\b[^>]*>/gi) ?? [];
    const unsandboxed = iframeTags.filter((t) => !/\bsandbox\s*=/i.test(t)).length;
    if (iframeTags.length === 0) {
        add(2, 1, { id: "iframes", category: "Exposure", title: "No embedded iframes", status: "pass", severity: "ok", detail: "The homepage embeds no third-party frames.", evidence: "0 <iframe> elements on the homepage", fix: "No action needed.", gdpr: "GDPR Art. 32 — integrity" });
    }
    else if (unsandboxed === 0) {
        add(2, 1, { id: "iframes", category: "Exposure", title: "Iframes sandboxed", status: "pass", severity: "ok", detail: `All ${iframeTags.length} embedded frame(s) carry a sandbox attribute limiting what they can do.`, evidence: `${iframeTags.length} iframe(s), all sandboxed`, fix: "No action needed.", gdpr: "GDPR Art. 32 — integrity" });
    }
    else {
        add(2, 0.4, { id: "iframes", category: "Exposure", title: "Iframes without sandbox", status: "warn", severity: "medium", detail: `${unsandboxed} of ${iframeTags.length} embedded frame(s) run without a sandbox: the embedded site can navigate your page, open popups and track visitors with few limits.`, evidence: `${iframeTags.length} iframe(s) on the homepage, ${unsandboxed} without sandbox attribute`, fix: "Add sandbox with only the permissions each embed truly needs, and loading=\"lazy\" plus a click-to-load facade for video/maps.", gdpr: "GDPR Art. 32 — integrity" });
    }
    const scriptTags = html.match(/<script\b[^>]*\bsrc\s*=\s*["'][^"']+["'][^>]*>/gi) ?? [];
    const externalScripts = scriptTags.filter((tag) => {
        const src = /\bsrc\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1] ?? "";
        if (src.startsWith("//"))
            return true;
        try {
            const u = new URL(src, site.finalUrl);
            return u.hostname !== finalHost && !u.hostname.endsWith(`.${finalHost}`);
        }
        catch {
            return false;
        }
    });
    const noSri = externalScripts.filter((tag) => !/\bintegrity\s*=/i.test(tag));
    if (externalScripts.length === 0) {
        add(2, 1, { id: "sri", category: "Exposure", title: "No third-party scripts", status: "pass", severity: "ok", detail: "The homepage loads no scripts from other domains: no supply-chain exposure here.", evidence: "0 external <script> tags", fix: "No action needed.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else if (noSri.length === 0) {
        add(2, 1, { id: "sri", category: "Exposure", title: "Third-party scripts pinned with integrity checks", status: "pass", severity: "ok", detail: `All ${externalScripts.length} external scripts carry Subresource Integrity hashes.`, evidence: `${externalScripts.length} external script(s), all with integrity attribute`, fix: "Update the hashes whenever a script version changes.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else {
        add(2, 0.3, { id: "sri", category: "Exposure", title: "Third-party scripts without integrity checks", status: "warn", severity: "medium", detail: `${noSri.length} of ${externalScripts.length} external scripts load without Subresource Integrity: if that provider is compromised, malicious code runs on your site automatically.`, evidence: `${externalScripts.length} external script(s), ${noSri.length} without integrity attribute`, fix: "Add integrity hashes (SRI) to external scripts, or self-host them.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    const mixed = (html.match(/\bsrc\s*=\s*["']http:\/\//gi) ?? []).length
        + (html.match(/<link\b[^>]*\bhref\s*=\s*["']http:\/\//gi) ?? []).length;
    if (mixed === 0) {
        add(3, 1, { id: "mixed", category: "Encryption", title: "No unencrypted content", status: "pass", severity: "ok", detail: "No resources loaded over plain HTTP inside the page.", evidence: "0 http:// resource references in the homepage HTML", fix: "No action needed.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else {
        add(3, 0, { id: "mixed", category: "Encryption", title: "Content loaded without encryption", status: "warn", severity: "medium", detail: `${mixed} resources loaded over HTTP: they can be modified in transit and weaken your HTTPS page.`, evidence: `${mixed} http:// resource reference(s) in the homepage HTML`, fix: "Serve every resource (images, scripts, fonts) over HTTPS.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    /* --- Forms --- */
    const formBlocks = html.match(/<form\b[\s\S]*?<\/form>/gi) ?? [];
    const formTags = html.match(/<form\b[^>]*>/gi) ?? [];
    const insecureForms = formTags.filter((tag) => /\baction\s*=\s*["']http:\/\//i.test(tag)).length;
    const externalFormHosts = new Set();
    for (const tag of formTags) {
        const action = /\baction\s*=\s*["']([^"']+)["']/i.exec(tag)?.[1];
        if (!action)
            continue;
        try {
            const u = new URL(action, site.finalUrl);
            if (u.hostname !== finalHost && !u.hostname.endsWith(`.${finalHost}`))
                externalFormHosts.add(u.hostname);
        }
        catch {
            continue;
        }
    }
    const getSensitiveForms = formBlocks.filter((block) => {
        const open = /<form\b[^>]*>/i.exec(block)?.[0] ?? "";
        const isGet = !/\bmethod\s*=\s*["']post["']/i.test(open);
        return isGet && /type\s*=\s*["'](password|email)["']/i.test(block);
    }).length;
    const passwordFields = html.match(/<input\b[^>]*\btype\s*=\s*["']password["'][^>]*>/gi) ?? [];
    const passwordNoAutocomplete = passwordFields.filter((tag) => !/\bautocomplete\s*=/i.test(tag)).length;
    const formEvidence = trunc(`${formTags.length} form(s) · ${passwordFields.length} password field(s)${externalFormHosts.size ? ` · submits to: ${[...externalFormHosts].join(", ")}` : ""}${getSensitiveForms ? ` · ${getSensitiveForms} GET form(s) with email/password` : ""}`);
    if (insecureForms > 0) {
        add(4, 0, { id: "forms", category: "Forms", title: "Form submits over unencrypted HTTP", status: "fail", severity: "critical", detail: `${insecureForms} form(s) send data to an http:// address: everything typed there, including passwords, travels in plain text.`, evidence: formEvidence, fix: "Point every form action to an HTTPS endpoint.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else if (passwordFields.length > 0 && !site.https) {
        add(4, 0, { id: "forms", category: "Forms", title: "Password field on an unencrypted page", status: "fail", severity: "critical", detail: "This page asks for a password without HTTPS: credentials can be intercepted on the network.", evidence: formEvidence, fix: "Serve every page with a login form over HTTPS with HSTS.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    else if (getSensitiveForms > 0) {
        add(4, 0.3, { id: "forms", category: "Forms", title: "Email/password form submits via GET", status: "fail", severity: "high", detail: "A form collecting email or password submits with GET, putting the values in the URL — where they are stored in browser history, server logs and analytics.", evidence: formEvidence, fix: "Use method=\"post\" for every form that collects personal data.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (externalFormHosts.size > 0) {
        add(4, 0.6, { id: "forms", category: "Forms", title: "Form data sent to a third party", status: "warn", severity: "medium", detail: `Form submissions go directly to ${[...externalFormHosts].join(", ")} — a data processor your privacy policy must name, with a contract behind it. AI builders wire forms to random endpoints without telling you.`, evidence: formEvidence, fix: "Confirm the processor, sign a data-processing agreement, and declare it in your privacy policy — or collect the data on your own backend.", gdpr: "GDPR Art. 28 — processors" });
    }
    else if (passwordNoAutocomplete > 0) {
        add(4, 0.7, { id: "forms", category: "Forms", title: "Password fields missing autocomplete hints", status: "warn", severity: "low", detail: "Password fields without autocomplete attributes fight password managers, pushing users toward weaker, reused passwords.", evidence: formEvidence, fix: "Add autocomplete=\"current-password\" or \"new-password\" as appropriate.", gdpr: "GDPR Art. 25 — privacy by design" });
    }
    else {
        add(4, 1, { id: "forms", category: "Forms", title: "Forms look safe", status: "pass", severity: "ok", detail: formTags.length === 0 ? "No forms on the homepage." : "No form submits over plain HTTP or via GET with personal data, and password fields are configured correctly.", evidence: formEvidence, fix: "Re-check checkout, login and account pages in a full audit.", gdpr: "GDPR Art. 32 — security of processing" });
    }
    /* --- Legal pages, consent, trackers --- */
    const legal = probes.legal;
    const legalOk = (entry) => entry !== null && entry.status !== null && entry.status >= 200 && entry.status < 400;
    const legalEvidence = (label, entry) => entry ? `${label}: ${trunc(entry.url, 90)} → ${entry.status === null ? "no answer" : `HTTP ${entry.status}`}` : `${label}: no link found in homepage HTML`;
    if (legalOk(legal.privacy)) {
        add(4, 1, { id: "privacy", category: "Legal pages", title: "Privacy policy reachable", status: "pass", severity: "ok", detail: "The homepage links a privacy policy and the page answers.", evidence: legalEvidence("Privacy", legal.privacy), fix: "Make sure it is current and complete (controller, purposes, rights).", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else if (legal.privacy) {
        add(4, 0, { id: "privacy", category: "Legal pages", title: "Privacy policy link is broken", status: "fail", severity: "high", detail: "The homepage links a privacy policy, but the page does not answer — visitors and regulators hit a dead end. A broken legal link reads as no policy at all.", evidence: legalEvidence("Privacy", legal.privacy), fix: "Fix the privacy page URL and verify it returns HTTP 200.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else if (/privacy|informativa/i.test(html)) {
        add(4, 0.5, { id: "privacy", category: "Legal pages", title: "Privacy mentioned but no policy link found", status: "warn", severity: "medium", detail: "The word privacy appears on the homepage, but no reachable policy link was found in the HTML — it may be hidden behind JavaScript or missing entirely.", evidence: legalEvidence("Privacy", legal.privacy), fix: "Link the privacy policy from the footer of every page with a normal anchor.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else {
        add(4, 0, { id: "privacy", category: "Legal pages", title: "Privacy policy not found", status: "fail", severity: "high", detail: "No privacy link or reference on the homepage: visitors cannot tell who processes their data or why. AI builders routinely forget legal pages.", evidence: legalEvidence("Privacy", legal.privacy), fix: "Publish a complete privacy policy and link it from every page.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    const termsOk = legalOk(legal.terms);
    const cookieOk = legalOk(legal.cookie);
    if (termsOk && cookieOk) {
        add(3, 1, { id: "legal-pages", category: "Legal pages", title: "Terms and cookie policy reachable", status: "pass", severity: "ok", detail: "Both the terms and the cookie policy are linked and answer.", evidence: trunc(`${legalEvidence("Terms", legal.terms)} · ${legalEvidence("Cookie", legal.cookie)}`, 220), fix: "Keep them matching what the site actually does.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else if (termsOk || cookieOk) {
        add(3, 0.5, { id: "legal-pages", category: "Legal pages", title: termsOk ? "Cookie policy missing or broken" : "Terms page missing or broken", status: "warn", severity: "medium", detail: `One of the two standard legal pages could not be verified from the homepage. Regulators and payment providers check both.`, evidence: trunc(`${legalEvidence("Terms", legal.terms)} · ${legalEvidence("Cookie", legal.cookie)}`, 220), fix: "Publish the missing page and link it from the footer.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else {
        add(3, 0, { id: "legal-pages", category: "Legal pages", title: "Terms and cookie policy not found", status: "fail", severity: "medium", detail: "Neither a terms page nor a cookie policy could be verified from the homepage — the legal layer AI builders skip.", evidence: trunc(`${legalEvidence("Terms", legal.terms)} · ${legalEvidence("Cookie", legal.cookie)}`, 220), fix: "Publish real terms and a cookie policy that match your trackers, linked from every page.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    const trackers = TRACKERS.filter((t) => t.pattern.test(html));
    const trackerNames = trackers.map((t) => t.name);
    const replayTrackers = trackers.filter((t) => t.replay).map((t) => t.name);
    const hasConsent = CONSENT_MARKERS.test(html);
    if (hasConsent) {
        add(4, 1, { id: "consent", category: "Trackers & consent", title: "Cookie consent tool detected", status: "pass", severity: "ok", detail: "A consent banner or consent management platform is present.", evidence: "Consent platform markers found in homepage HTML", fix: "Check that rejecting is as easy as accepting and that trackers only start after consent.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    else if (trackerNames.length > 0 || setCookies.length > 0) {
        add(4, 0, { id: "consent", category: "Trackers & consent", title: "Cookie consent not detected", status: "fail", severity: "high", detail: "Your site uses cookies or trackers but no consent banner was detected: data may flow before the visitor can choose.", evidence: trunc(`${trackerNames.length} tracker(s), ${setCookies.length} cookie(s), no consent markers in HTML`), fix: "Install a consent platform that blocks trackers until acceptance.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    else {
        add(4, 1, { id: "consent", category: "Trackers & consent", title: "No consent to collect on the homepage", status: "pass", severity: "ok", detail: "No trackers or cookies detected on the homepage.", evidence: "0 trackers, 0 cookies, no consent tool needed here", fix: "Re-check if you add analytics or marketing tools.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    if (trackerNames.length === 0) {
        add(6, 1, { id: "trackers", category: "Trackers & consent", title: "No third-party trackers", status: "pass", severity: "ok", detail: "No analytics or advertising scripts detected in the homepage code.", evidence: "No known tracker patterns in homepage HTML", fix: "No action needed.", gdpr: "GDPR Art. 5 — lawfulness and transparency" });
    }
    else if (hasConsent) {
        add(6, 0.6, { id: "trackers", category: "Trackers & consent", title: "Trackers present with consent tool", status: "warn", severity: "medium", detail: `Detected: ${trackerNames.join(", ")}.${replayTrackers.length ? ` Session recording (${replayTrackers.join(", ")}) captures real visitor behaviour and needs explicit consent plus masking of typed data.` : ""} They must only activate after consent and be declared in your privacy policy.`, evidence: trunc(trackerNames.join(" · "), 220), fix: "Verify with a real test that no script fires before acceptance.", gdpr: "GDPR Art. 5 & 7 — prior consent" });
    }
    else {
        add(6, 0, { id: "trackers", category: "Trackers & consent", title: "Trackers active with no consent detected", status: "fail", severity: "critical", detail: `Detected: ${trackerNames.join(", ")}.${replayTrackers.length ? ` Session recording (${replayTrackers.join(", ")}) is among them — it can capture everything visitors type and see.` : ""} If they fire on page load, they send data to third parties before any consent: one of the most fined violations. AI builders paste pixels in by default.`, evidence: trunc(trackerNames.join(" · "), 220), fix: "Block every tracker until the visitor explicitly consents.", gdpr: "GDPR Art. 5 & 7 — prior consent" });
    }
    /* --- Secrets & source exposure (types and counts only, never values) --- */
    const secretPatterns = [
        { label: "private key block", pattern: /-----BEGIN (?:RSA |EC |OPENSSH |PGP )?PRIVATE KEY-----/g, critical: true },
        { label: "Stripe live secret key", pattern: /\b(?:sk|rk)_live_[A-Za-z0-9]{16,}/g, critical: true },
        { label: "Stripe webhook secret", pattern: /\bwhsec_[A-Za-z0-9]{16,}/g, critical: true },
        { label: "AWS access key ID", pattern: /\bAKIA[0-9A-Z]{16}\b/g, critical: true },
        { label: "GitHub token", pattern: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}|\bgithub_pat_[A-Za-z0-9_]{30,}/g, critical: true },
        { label: "Slack token", pattern: /\bxox[baprs]-[A-Za-z0-9-]{10,}/g, critical: true },
        { label: "OpenAI-style API key", pattern: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/g, critical: true },
        { label: "Google API key", pattern: /\bAIza[0-9A-Za-z_-]{30,}/g, critical: false },
    ];
    const secretHits = [];
    let secretCritical = false;
    for (const sp of secretPatterns) {
        const count = (html.match(sp.pattern) ?? []).length;
        if (count > 0) {
            secretHits.push(`${sp.label} ×${count}`);
            if (sp.critical)
                secretCritical = true;
        }
    }
    // JWTs: decode only the role claim type, never report the token.
    const jwts = html.match(/\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) ?? [];
    let jwtNote = null;
    if (jwts.length > 0) {
        let serviceRole = false;
        let anon = false;
        for (const jwt of jwts.slice(0, 5)) {
            try {
                const payload = jwt.split(".")[1] ?? "";
                const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
                if (decoded.includes("service_role"))
                    serviceRole = true;
                if (decoded.includes('"anon"'))
                    anon = true;
            }
            catch {
                continue;
            }
        }
        if (serviceRole) {
            secretHits.push("Supabase service_role key (full database access) ×1+");
            secretCritical = true;
        }
        else if (anon) {
            jwtNote = "public anon key present — safe only if row-level security is enforced";
        }
        else {
            secretHits.push(`JWT token in page source ×${jwts.length}`);
        }
    }
    const genericSecrets = (html.match(/(?:api[_-]?key|client[_-]?secret|access[_-]?token|auth[_-]?token)\s*[:=]\s*["'][^"']{12,}["']/gi) ?? [])
        .filter((s) => !/your|example|placeholder|xxxx|changeme|insert|replace/i.test(s)).length;
    if (genericSecrets > 0 && secretHits.length === 0) {
        secretHits.push(`hard-coded key/token assignment ×${genericSecrets}`);
    }
    if (secretHits.length > 0) {
        add(7, 0, { id: "secrets", category: "Exposure", title: "Secrets readable in the page source", status: "fail", severity: secretCritical ? "critical" : "high", detail: "Anyone who opens View Source can copy these credentials and use them as you — spend your budget, read your data, or impersonate your service. AI-generated code hard-codes keys exactly like this. Values are never shown in this report.", evidence: trunc(`Found (type only): ${secretHits.join(" · ")}`), fix: "Rotate every exposed credential now, move secrets server-side, and add secret scanning to your repository.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else if (jwtNote) {
        add(7, 0.8, { id: "secrets", category: "Exposure", title: "Public anon key in page source", status: "warn", severity: "low", detail: `A ${jwtNote}. This is the intended pattern for browser apps, but only when every table enforces row-level security — otherwise it is a public database key.`, evidence: "JWT with anon role detected (value not shown)", fix: "Verify row-level security on every table; never ship the service_role key to the browser.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else {
        add(7, 1, { id: "secrets", category: "Exposure", title: "No secrets in the page source", status: "pass", severity: "ok", detail: "No API keys, tokens or private keys were pattern-matched in the homepage HTML.", evidence: "0 secret patterns matched (Stripe/AWS/GitHub/Slack/Google/JWT/private-key)", fix: "A full audit also scans your JS bundles and repository history.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    const comments = [...html.matchAll(/<!--([\s\S]*?)-->/g)].map((c) => c[1] ?? "");
    const commentKeywords = ["password", "secret", "token", "api key", "apikey", "credential", "todo", "fixme", "admin", "debug", "staging", "internal", "backdoor", "hack"];
    const flaggedKeywords = commentKeywords.filter((k) => comments.some((c) => c.toLowerCase().includes(k)));
    if (flaggedKeywords.length > 0) {
        add(1, 0.3, { id: "comments", category: "Exposure", title: "Sensitive words in HTML comments", status: "warn", severity: "low", detail: "Developer comments shipped to production mention sensitive topics. Comments are public: attackers read them for hints about admin paths, staging hosts and unfinished security work. Comment text is never shown in this report.", evidence: trunc(`${comments.length} HTML comment(s); flagged keywords: ${flaggedKeywords.join(", ")}`), fix: "Strip comments from production builds and rotate anything they referenced.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(1, 1, { id: "comments", category: "Exposure", title: "No sensitive HTML comments", status: "pass", severity: "ok", detail: "Production HTML comments contain no sensitive keywords.", evidence: `${comments.length} HTML comment(s), none flagged`, fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    const maps = probes.sourceMaps;
    if (maps.exposed.length > 0 || maps.inline) {
        add(3, maps.withSources ? 0.2 : 0.5, { id: "source-maps", category: "Exposure", title: "Source maps exposed in production", status: "warn", severity: maps.withSources ? "medium" : "low", detail: maps.withSources ? "Your production source maps include the original source code: anyone can reconstruct your unminified application, comments and internal endpoints." : "Source-map files are reachable in production, exposing your original file structure and easing reverse engineering.", evidence: trunc(`${maps.inline ? "inline sourceMappingURL in HTML" : ""}${maps.exposed.length ? `${maps.inline ? " · " : ""}map file(s): ${maps.exposed.join(", ")}` : ""}`), fix: "Disable source-map generation for production, or restrict .map files to authenticated error-tracking uploads.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(3, 1, { id: "source-maps", category: "Exposure", title: "No source maps exposed", status: "pass", severity: "ok", detail: "The homepage's own script files do not expose production source maps.", evidence: `${maps.checked} same-host script(s) checked for .map files, none exposed`, fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    const listing = /<title>\s*index of\b/i.test(html) || (/parent directory/i.test(html) && /index of \//i.test(html));
    if (listing) {
        add(2, 0, { id: "directory-listing", category: "Exposure", title: "Directory listing exposed", status: "fail", severity: "high", detail: "The server lists directory contents publicly: file names, backups and uploads become a shopping list for attackers.", evidence: "Homepage answers with an autoindex (\"Index of\") listing", fix: "Disable autoindex/directory listing and remove backup or export files from the web root.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    else {
        add(2, 1, { id: "directory-listing", category: "Exposure", title: "No directory listing on the homepage", status: "pass", severity: "ok", detail: "The homepage does not expose an autoindex file listing.", evidence: "No \"Index of\" listing signals in the homepage response", fix: "A full audit checks upload and backup directories too.", gdpr: "GDPR Art. 32 — confidentiality" });
    }
    const robotsBody = probes.robots.body;
    const robotsOk = probes.robots.status !== null && probes.robots.status >= 200 && probes.robots.status < 300 && /user-agent|sitemap/i.test(robotsBody);
    const sitemapDeclared = /^\s*sitemap\s*:/im.test(robotsBody);
    const sensitiveDisallow = [...robotsBody.matchAll(/^\s*disallow\s*:\s*(\S+)/gim)]
        .map((d) => d[1] ?? "")
        .filter((p) => /admin|wp-admin|\.git|backup|private|config|staging|internal/i.test(p));
    if (robotsOk && sitemapDeclared && sensitiveDisallow.length === 0) {
        add(1, 1, { id: "robots", category: "Exposure", title: "robots.txt and sitemap declared", status: "pass", severity: "ok", detail: "Crawlers get clear rules and a sitemap, with no sensitive paths advertised.", evidence: "robots.txt → HTTP 200 with Sitemap declaration", fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else if (robotsOk) {
        add(1, 0.6, { id: "robots", category: "Exposure", title: sensitiveDisallow.length ? "robots.txt advertises sensitive paths" : "robots.txt without sitemap", status: "warn", severity: "low", detail: sensitiveDisallow.length ? `robots.txt is public, and yours names sensitive paths (${sensitiveDisallow.slice(0, 4).join(", ")}). Disallow is a request to honest crawlers, and a map for dishonest ones.` : "robots.txt answers but declares no sitemap, so search engines guess your structure.", evidence: trunc(`robots.txt → HTTP ${probes.robots.status}${sitemapDeclared ? " · sitemap declared" : " · no sitemap"}${sensitiveDisallow.length ? ` · sensitive Disallow: ${sensitiveDisallow.slice(0, 4).join(", ")}` : ""}`), fix: sensitiveDisallow.length ? "Protect those paths with authentication instead of advertising them; keep robots.txt generic." : "Add a Sitemap: line pointing at your XML sitemap.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(1, 0.3, { id: "robots", category: "Exposure", title: "No usable robots.txt", status: "warn", severity: "low", detail: "No robots.txt was found, so crawlers (including AI scrapers) have no declared rules for your site.", evidence: `robots.txt → ${probes.robots.status === null ? "no answer" : `HTTP ${probes.robots.status}`}`, fix: "Publish a robots.txt with crawler rules and a sitemap declaration.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    if (probes.securityTxt) {
        add(1, 1, { id: "securitytxt", category: "Exposure", title: "security.txt published", status: "pass", severity: "ok", detail: "Researchers who find a flaw know exactly how to reach you responsibly.", evidence: "/.well-known/security.txt or /security.txt answers with a Contact", fix: "Keep the contact and expiry date current.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(1, 0, { id: "securitytxt", category: "Exposure", title: "No security.txt", status: "warn", severity: "low", detail: "No public security contact: someone who finds a vulnerability on your site has no obvious way to warn you before it is abused.", evidence: "No security.txt with a Contact at /.well-known/ or /", fix: "Publish /.well-known/security.txt with a monitored contact address.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    /* --- DNS & email anti-spoofing (public records only) --- */
    const dns = probes.dns;
    const dnsUnknown = !dns.ok;
    if (dnsUnknown && !dns.spf) {
        add(3, 0.5, { id: "spf", category: "DNS & email", title: "SPF could not be verified", status: "warn", severity: "low", detail: "Our DNS lookup did not complete, so we cannot confirm your email anti-spoofing record.", evidence: `TXT lookup for ${dns.domain} did not complete`, fix: "Re-run the scan; if it persists, check your DNS provider.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else if (!dns.spf) {
        add(3, 0, { id: "spf", category: "DNS & email", title: "No SPF record — email can be spoofed", status: "fail", severity: "high", detail: "Without SPF, anyone can send email that claims to come from your domain, and receiving servers have no list of your legitimate senders to check against. Phishing in your name becomes trivial.", evidence: `No v=spf1 TXT record on ${dns.domain}`, fix: "Publish an SPF record listing your real senders and ending in -all.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else if (/\+all\b/.test(dns.spf)) {
        add(3, 0, { id: "spf", category: "DNS & email", title: "SPF allows every sender (+all)", status: "fail", severity: "critical", detail: "Your SPF record ends in +all, which authorises the whole internet to send email as your domain — worse than having no record, because it looks configured.", evidence: trunc(`SPF on ${dns.domain}: ${dns.spf}`), fix: "Replace +all with -all and list only your real sending services.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else if (/-all\b/.test(dns.spf)) {
        add(3, 1, { id: "spf", category: "DNS & email", title: "SPF record with hard fail (-all)", status: "pass", severity: "ok", detail: "Receiving servers can reject mail from senders you did not authorise.", evidence: trunc(`SPF on ${dns.domain}: ${dns.spf}`), fix: "Keep the sender list current when you change email providers.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else {
        add(3, 0.6, { id: "spf", category: "DNS & email", title: "SPF soft-fail (~all or ?all)", status: "warn", severity: "medium", detail: "Your SPF record only soft-fails unauthorised senders, so spoofed mail is often still delivered. It reads as configured while protecting little.", evidence: trunc(`SPF on ${dns.domain}: ${dns.spf}`), fix: "Once your sender list is complete, tighten the record to -all.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    const dmarcPolicy = dns.dmarc ? (/p\s*=\s*(reject|quarantine|none)/i.exec(dns.dmarc)?.[1]?.toLowerCase() ?? null) : null;
    if (dnsUnknown && !dns.dmarc) {
        add(4, 0.5, { id: "dmarc", category: "DNS & email", title: "DMARC could not be verified", status: "warn", severity: "low", detail: "Our DNS lookup did not complete, so we cannot confirm your DMARC policy.", evidence: `TXT lookup for _dmarc.${dns.domain} did not complete`, fix: "Re-run the scan; if it persists, check your DNS provider.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else if (!dns.dmarc) {
        add(4, 0, { id: "dmarc", category: "DNS & email", title: "No DMARC policy — spoofed mail has no instructions", status: "fail", severity: "high", detail: "Without DMARC, receiving servers get no instruction on what to do with mail that fails authentication in your name, and you get no reports of who is spoofing you.", evidence: `No v=DMARC1 TXT record on _dmarc.${dns.domain}`, fix: "Publish DMARC starting at p=none with reporting, then move to quarantine and reject.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else if (dmarcPolicy === "reject" || dmarcPolicy === "quarantine") {
        add(4, 1, { id: "dmarc", category: "DNS & email", title: `DMARC enforced (p=${dmarcPolicy})`, status: "pass", severity: "ok", detail: "Receiving servers are told to quarantine or reject mail that fails authentication as your domain.", evidence: trunc(`DMARC on _dmarc.${dns.domain}: ${dns.dmarc}`), fix: "Keep reading the aggregate reports for new legitimate senders.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    else {
        add(4, 0.5, { id: "dmarc", category: "DNS & email", title: "DMARC in monitor-only mode (p=none)", status: "warn", severity: "medium", detail: "DMARC exists but only monitors: spoofed mail is reported, not blocked. This is a starting step, not protection.", evidence: trunc(`DMARC on _dmarc.${dns.domain}: ${dns.dmarc}`), fix: "After reviewing reports, raise the policy to p=quarantine, then p=reject.", gdpr: "GDPR Art. 32 — integrity (phishing against your customers)" });
    }
    const nullMx = dns.mx.some((r) => /^0\s+\.?$/.test(r.trim()));
    if (dns.mx.length > 0) {
        add(1, 1, { id: "mx", category: "DNS & email", title: nullMx ? "Null MX declared (domain sends no mail)" : "MX records present", status: "pass", severity: "ok", detail: nullMx ? "Your domain explicitly declares it never sends or receives email, which helps receivers reject spoofed mail." : "Your domain declares where its email is delivered.", evidence: trunc(`MX on ${dns.domain}: ${dns.mx.join(" · ")}`), fix: "No action needed.", gdpr: "GDPR Art. 32 — integrity" });
    }
    else {
        add(1, 0.4, { id: "mx", category: "DNS & email", title: "No MX records", status: "warn", severity: "low", detail: "No mail servers are declared. If this domain never sends email, say so explicitly; if it does, your mail setup is incomplete and spoofing checks get ambiguous.", evidence: `No MX records on ${dns.domain}`, fix: "Add MX records for your mail provider, or a null MX (0 .) plus SPF -all and DMARC reject if the domain sends no mail.", gdpr: "GDPR Art. 32 — integrity" });
    }
    if (dns.caa.length > 0) {
        add(1, 1, { id: "caa", category: "DNS & email", title: "CAA record restricts certificate issuers", status: "pass", severity: "ok", detail: "Only the certificate authorities you named may issue TLS certificates for this domain.", evidence: trunc(`CAA on ${dns.domain}: ${dns.caa.join(" · ")}`), fix: "No action needed.", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    else {
        add(1, 0.4, { id: "caa", category: "DNS & email", title: "No CAA record", status: "warn", severity: "low", detail: "Any certificate authority in the world may issue a TLS certificate for your domain. A CAA record limits issuance to your provider and makes rogue certificates harder.", evidence: `No CAA records on ${dns.domain}`, fix: "Publish a CAA record naming your certificate authority (and iodef for reports).", gdpr: "GDPR Art. 32 — appropriate technical measures" });
    }
    const cname = dns.cname;
    if (cname && cname.dangling) {
        add(3, 0, { id: "cname", category: "DNS & email", title: "Dangling CNAME — subdomain takeover risk", status: "fail", severity: cname.knownService ? "critical" : "high", detail: `${cname.name} points at ${cname.target}, which no longer resolves. If that target is a claimable service name, an attacker can register it and serve content — with valid HTTPS — under your domain, inheriting its trust and cookies.`, evidence: `${cname.name} CNAME → ${cname.target} (target has no A/AAAA records)`, fix: "Remove the dangling DNS record today, or reclaim the target service before someone else does.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else if (cname) {
        add(3, 1, { id: "cname", category: "DNS & email", title: "CNAME target resolves", status: "pass", severity: "ok", detail: "The checked host's CNAME target is alive, so there is no obvious takeover opening.", evidence: `${cname.name} CNAME → ${cname.target} (resolves)`, fix: "Audit every subdomain's DNS whenever a service is cancelled.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    else {
        add(3, 1, { id: "cname", category: "DNS & email", title: "No dangling CNAME found", status: "pass", severity: "ok", detail: "Neither the host nor its www twin points at a dead target.", evidence: `No CNAME on ${host} or its www twin`, fix: "A full audit inventories every subdomain, not just www.", gdpr: "GDPR Art. 32 — integrity and confidentiality" });
    }
    /* --- GDPR specialist: the work a privacy specialist does by hand ---
     * Reads the actual privacy/cookie page text and the homepage forms,
     * consent signals and third-party transfers, and maps each gap to
     * the article a regulator would cite. Keyword evidence only — the
     * page text itself never leaves the server. */
    const privacyText = legal.privacyText;
    const cookieText = legal.cookieText;
    const homeText = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ");
    const art13 = [
        { label: "data controller identity", pattern: /data controller|titolare del trattamento|verantwortliche stelle|controller is|titolare è/i },
        { label: "purposes and lawful basis", pattern: /lawful basis|legal basis|base giuridica|finalit[aà] del trattamento|purposes? of (the )?processing|rechtsgrundlage/i },
        { label: "data-subject rights", pattern: /right (of|to) (access|erasure|rectification|portability)|diritti dell'interessato|diritto di accesso|betroffenenrechte|your rights/i },
        { label: "retention period", pattern: /retention|how long we (keep|retain|store)|periodo di conservazione|conservati per|speicherdauer|aufbewahrung/i },
        { label: "contact / DPO", pattern: /data protection officer|responsabile della protezione|dpo\b|privacy@|datenschutzbeauftragter/i },
        { label: "recipients / processors", pattern: /recipients|destinatari|data processors|responsabili del trattamento|empfänger|auftragsverarbeiter/i },
    ];
    const art13Found = art13.filter((s) => s.pattern.test(privacyText));
    const art13Missing = art13.filter((s) => !s.pattern.test(privacyText)).map((s) => s.label);
    if (!privacyText) {
        add(6, 0, { id: "privacy-content", category: "GDPR specialist", title: "Privacy policy content could not be read", status: "fail", severity: "high", detail: "A specialist reads the policy itself, not just the link: without readable policy text there is no evidence visitors are told who processes their data, why, and for how long.", evidence: legalEvidence("Privacy", legal.privacy), fix: "Publish a complete, server-rendered privacy policy (controller, purposes, lawful basis, rights, retention, recipients, contact) linked from every page.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else if (art13Found.length >= 5) {
        add(6, 1, { id: "privacy-content", category: "GDPR specialist", title: "Privacy policy covers the Art. 13 essentials", status: "pass", severity: "ok", detail: `The policy text covers ${art13Found.length} of the 6 sections a specialist checks first${art13Missing.length ? ` (still thin on: ${art13Missing.join(", ")})` : ""}.`, evidence: `Sections found: ${art13Found.map((s) => s.label).join(" · ")}`, fix: art13Missing.length ? `Strengthen the missing section: ${art13Missing.join(", ")}.` : "Keep it matching what the site actually does; review it whenever a tool changes.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else if (art13Found.length >= 3) {
        add(6, 0.5, { id: "privacy-content", category: "GDPR specialist", title: "Privacy policy is incomplete", status: "warn", severity: "medium", detail: `The policy exists but a specialist read finds only ${art13Found.length} of the 6 Art. 13 essentials. Missing: ${art13Missing.join(", ")}. Template policies AI builders paste in usually miss exactly these.`, evidence: `Sections found: ${art13Found.map((s) => s.label).join(" · ") || "none"}`, fix: `Add the missing sections (${art13Missing.join(", ")}) with your real details — not template filler.`, gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    else {
        add(6, 0.15, { id: "privacy-content", category: "GDPR specialist", title: "Privacy policy is a shell", status: "fail", severity: "high", detail: `The linked page answers, but its text covers only ${art13Found.length} of the 6 Art. 13 essentials (missing: ${art13Missing.join(", ")}). To a regulator that reads as no real policy.`, evidence: `Policy text length ${privacyText.length} chars · sections found: ${art13Found.map((s) => s.label).join(" · ") || "none"}`, fix: "Rewrite the policy around your real processing: controller, purposes, lawful basis, rights, retention, recipients, contact.", gdpr: "GDPR Art. 13–14 — information to data subjects" });
    }
    const rightsContact = /privacy@|dpo@|data protection|protezione dei dati|exercise your rights|esercitare i (tuoi|suoi) diritti/i.test(`${privacyText} ${homeText}`)
        || /mailto:[^"']*(privacy|dpo|gdpr)/i.test(html);
    if (rightsContact && art13Found.some((s) => s.label === "data-subject rights")) {
        add(3, 1, { id: "rights-contact", category: "GDPR specialist", title: "Data-subject rights have a working contact", status: "pass", severity: "ok", detail: "Visitors are told their rights and given a privacy contact to exercise them — the first thing a complaint handler checks.", evidence: "Rights section in policy + privacy/DPO contact found", fix: "Answer rights requests within one month and log them (Art. 12).", gdpr: "GDPR Art. 12, 15–22 — data-subject rights" });
    }
    else if (rightsContact || art13Found.some((s) => s.label === "data-subject rights")) {
        add(3, 0.5, { id: "rights-contact", category: "GDPR specialist", title: "Rights or privacy contact is half-built", status: "warn", severity: "medium", detail: rightsContact ? "A privacy contact exists, but the policy does not clearly explain the rights (access, erasure, portability…)." : "The policy lists rights, but no dedicated privacy/DPO contact was found to exercise them.", evidence: rightsContact ? "Privacy contact found · rights section weak/absent" : "Rights section found · no privacy/DPO contact", fix: "Publish both: a plain-language rights section and a monitored privacy@ contact.", gdpr: "GDPR Art. 12, 15–22 — data-subject rights" });
    }
    else {
        add(3, 0, { id: "rights-contact", category: "GDPR specialist", title: "No way to exercise data-subject rights", status: "fail", severity: "medium", detail: "No rights section and no privacy contact were found. The first access or erasure request becomes a complaint — and complaints are what trigger investigations.", evidence: "No rights wording and no privacy/DPO contact in homepage or policy text", fix: "Add a rights section to the policy and a monitored privacy contact; prepare a one-month response process.", gdpr: "GDPR Art. 12, 15–22 — data-subject rights" });
    }
    const preTicked = (html.match(/<input\b[^>]*\btype\s*=\s*["']checkbox["'][^>]*\bchecked\b[^>]*>/gi) ?? []).length;
    const rejectWording = /reject all|rifiuta tutti|rifiuta|decline|refuse|only necessary|solo (i )?necessari|alle ablehnen|nur notwendige/i.test(homeText);
    if (preTicked > 0) {
        add(4, 0, { id: "consent-quality", category: "GDPR specialist", title: "Pre-ticked consent checkbox", status: "fail", severity: "high", detail: `${preTicked} checkbox(es) on the homepage arrive already ticked. Pre-ticked consent is invalid consent — the Court of Justice ruled on exactly this (Planet49).`, evidence: `${preTicked} checked checkbox input(s) in homepage HTML`, fix: "Ship every consent checkbox unticked; consent must be a clear affirmative action.", gdpr: "GDPR Art. 4(11) & 7 — valid consent" });
    }
    else if (hasConsent && rejectWording) {
        add(4, 1, { id: "consent-quality", category: "GDPR specialist", title: "Rejecting looks as easy as accepting", status: "pass", severity: "ok", detail: "A consent tool is present and reject/refuse wording is on the page — no pre-ticked boxes. That is the shape regulators ask for.", evidence: "Consent markers + reject wording found · 0 pre-ticked checkboxes", fix: "Keep reject one click, same layer as accept, and re-test after every banner change.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    else if (hasConsent) {
        add(4, 0.5, { id: "consent-quality", category: "GDPR specialist", title: "Consent banner without a visible reject", status: "warn", severity: "medium", detail: "A consent tool is present, but no reject/refuse option was found in the page text. Accept-only banners are the most fined consent pattern in the EU.", evidence: "Consent markers found · no reject wording in homepage text", fix: "Add a one-click 'Reject all' on the first layer, as prominent as 'Accept all'.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    else if (trackerNames.length > 0 || setCookies.length > 0) {
        add(4, 0.2, { id: "consent-quality", category: "GDPR specialist", title: "Consent quality cannot be shown", status: "fail", severity: "high", detail: "Cookies or trackers run with no consent tool detected, so there is no reject path at all — consent quality is not just weak, it is absent.", evidence: `${trackerNames.length} tracker(s), ${setCookies.length} cookie(s), no consent markers`, fix: "Install a consent platform with accept/reject parity that blocks trackers until choice.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    else {
        add(4, 1, { id: "consent-quality", category: "GDPR specialist", title: "No consent dark patterns on the homepage", status: "pass", severity: "ok", detail: "No trackers, cookies or pre-ticked boxes on the homepage — nothing to consent to here.", evidence: "0 trackers · 0 cookies · 0 pre-ticked checkboxes", fix: "Re-check the moment analytics or marketing tools are added.", gdpr: "GDPR Art. 7 — conditions for consent" });
    }
    const transferSignals = [
        { label: "Google Fonts (fonts.googleapis.com)", pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com/i },
        { label: "YouTube embed", pattern: /youtube(-nocookie)?\.com\/embed|youtube\.com\/iframe_api/i },
        { label: "Google Maps embed", pattern: /google\.com\/maps\/embed|maps\.googleapis\.com/i },
        { label: "reCAPTCHA", pattern: /google\.com\/recaptcha|gstatic\.com\/recaptcha/i },
        { label: "Meta/Facebook embed", pattern: /connect\.facebook\.net|facebook\.com\/plugins/i },
        { label: "X/Twitter embed", pattern: /platform\.twitter\.com|platform\.x\.com/i },
    ];
    const transfers = transferSignals.filter((t) => t.pattern.test(html)).map((t) => t.label);
    if (transfers.length === 0) {
        add(4, 1, { id: "transfers", category: "GDPR specialist", title: "No silent third-party transfers on load", status: "pass", severity: "ok", detail: "No Google Fonts, video/map embeds or social widgets load on the homepage — visitor IPs are not handed to third countries before any choice.", evidence: "0 known transfer embeds in homepage HTML", fix: "Self-host fonts and use click-to-load facades for video/maps to keep it that way.", gdpr: "GDPR Art. 44–49 — international transfers" });
    }
    else if (hasConsent) {
        add(4, 0.6, { id: "transfers", category: "GDPR specialist", title: "Third-party transfers behind a consent tool", status: "warn", severity: "medium", detail: `The homepage references ${transfers.join(", ")}. Each sends visitor IPs abroad on load unless your consent tool truly blocks them until acceptance — most banners do not block fonts and embeds.`, evidence: trunc(transfers.join(" · ")), fix: "Self-host fonts; put video/maps behind click-to-load; declare every transfer and its safeguard in the policy.", gdpr: "GDPR Art. 44–49 — international transfers" });
    }
    else {
        add(4, 0.2, { id: "transfers", category: "GDPR specialist", title: "Visitor data sent abroad on page load", status: "fail", severity: "high", detail: `${transfers.join(", ")} load(s) with no consent tool detected: every visitor's IP address is transferred to a third party (often the US) before any choice. German and French regulators have fined exactly this pattern.`, evidence: trunc(transfers.join(" · ")), fix: "Self-host fonts, click-to-load embeds, and gate anything left behind prior consent with declared safeguards.", gdpr: "GDPR Art. 44–49 — international transfers" });
    }
    const inputTags = html.match(/<input\b[^>]*>/gi) ?? [];
    const sensitiveFields = inputTags.filter((t) => /date[-_ ]?of[-_ ]?birth|birth|nascita|codice fiscale|fiscal|passport|health|salute|iban|salary|reddito/i.test(t)).length;
    const dataFields = inputTags.filter((t) => !/\btype\s*=\s*["'](hidden|submit|button|checkbox|radio)["']/i.test(t)).length;
    if (sensitiveFields > 0) {
        add(3, 0.3, { id: "data-minimisation", category: "GDPR specialist", title: "Sensitive data asked on the homepage", status: "warn", severity: "medium", detail: `${sensitiveFields} homepage field(s) ask for sensitive identifiers (birth date, fiscal code, health, IBAN…). Every extra field is extra breach impact and needs its own justification.`, evidence: `${dataFields} data field(s) on homepage · ${sensitiveFields} sensitive`, fix: "Ask only what the purpose needs, later in the flow, with the reason stated next to the field.", gdpr: "GDPR Art. 5(1)(c) — data minimisation" });
    }
    else if (dataFields > 12) {
        add(3, 0.6, { id: "data-minimisation", category: "GDPR specialist", title: "Homepage forms ask a lot", status: "warn", severity: "low", detail: `${dataFields} data fields on the homepage is a wide net. Minimisation is a legal duty, not just good UX — and shorter forms convert better.`, evidence: `${dataFields} data field(s) across ${formTags.length} form(s)`, fix: "Cut every field you cannot justify; split long forms and mark optional fields clearly.", gdpr: "GDPR Art. 5(1)(c) — data minimisation" });
    }
    else {
        add(3, 1, { id: "data-minimisation", category: "GDPR specialist", title: "Forms respect data minimisation", status: "pass", severity: "ok", detail: dataFields === 0 ? "No data fields on the homepage." : `Only ${dataFields} data field(s) and none sensitive — proportionate collection.`, evidence: `${dataFields} data field(s) · 0 sensitive`, fix: "Keep it that way when marketing asks for 'just one more field'.", gdpr: "GDPR Art. 5(1)(c) — data minimisation" });
    }
    const marketingForm = /newsletter|subscribe|iscriviti|abbonati|marketing/i.test(html) && dataFields > 0;
    const consentCheckbox = /<input\b[^>]*\btype\s*=\s*["']checkbox["'][^>]*>/i.test(html)
        && /privacy|consent|consenso|newsletter|marketing/i.test(homeText);
    if (marketingForm && preTicked > 0) {
        add(3, 0, { id: "marketing-consent", category: "GDPR specialist", title: "Marketing consent pre-ticked", status: "fail", severity: "high", detail: "A newsletter/marketing form ships with a pre-ticked box: every signup collected that way is unlawful marketing consent.", evidence: "Marketing form signals + pre-ticked checkbox", fix: "Untick it, separate marketing consent from terms acceptance, and use double opt-in.", gdpr: "GDPR Art. 7 + ePrivacy — marketing consent" });
    }
    else if (marketingForm && !consentCheckbox) {
        add(3, 0.4, { id: "marketing-consent", category: "GDPR specialist", title: "Newsletter signup without separate consent", status: "warn", severity: "medium", detail: "A newsletter/marketing form was found with no separate consent checkbox. Bundled or implied marketing consent does not hold up.", evidence: "Marketing form signals · no consent checkbox found", fix: "Add a separate, unticked marketing consent (not bundled with terms) and double opt-in.", gdpr: "GDPR Art. 7 + ePrivacy — marketing consent" });
    }
    else if (marketingForm) {
        add(3, 1, { id: "marketing-consent", category: "GDPR specialist", title: "Marketing consent kept separate", status: "pass", severity: "ok", detail: "The marketing form carries its own consent checkbox, unticked — the shape a specialist wants to see.", evidence: "Marketing form + separate unticked consent checkbox", fix: "Add double opt-in and one-click unsubscribe in every send.", gdpr: "GDPR Art. 7 + ePrivacy — marketing consent" });
    }
    else {
        add(3, 1, { id: "marketing-consent", category: "GDPR specialist", title: "No marketing capture on the homepage", status: "pass", severity: "ok", detail: "No newsletter/marketing form detected on the homepage.", evidence: "No marketing form signals", fix: "When you add one: separate unticked consent + double opt-in from day one.", gdpr: "GDPR Art. 7 + ePrivacy — marketing consent" });
    }
    const cookieInventory = /(_ga|_gid|_fbp|session|consent|duration|durata|expiry|scadenza|purpose|finalit)/i.test(cookieText)
        && cookieText.length > 400;
    if (cookieText && cookieInventory) {
        add(3, 1, { id: "cookie-inventory", category: "GDPR specialist", title: "Cookie policy actually inventories cookies", status: "pass", severity: "ok", detail: "The cookie policy names cookies with purposes/durations instead of generic filler — what a specialist compares against the real cookies set.", evidence: `Cookie policy text ${cookieText.length} chars with inventory signals`, fix: "Reconcile the list against a real browser session after every tool change.", gdpr: "ePrivacy + GDPR Art. 13 — cookie transparency" });
    }
    else if (cookieText) {
        add(3, 0.5, { id: "cookie-inventory", category: "GDPR specialist", title: "Cookie policy without an inventory", status: "warn", severity: "medium", detail: "The cookie policy answers but does not appear to list the actual cookies (names, purposes, durations). Generic text does not inform anyone.", evidence: `Cookie policy text ${cookieText.length} chars · no inventory signals`, fix: "List every cookie: name, provider, purpose, duration — and keep it synced with reality.", gdpr: "ePrivacy + GDPR Art. 13 — cookie transparency" });
    }
    else if (setCookies.length > 0 || trackerNames.length > 0) {
        add(3, 0.15, { id: "cookie-inventory", category: "GDPR specialist", title: "Cookies set, none declared", status: "fail", severity: "medium", detail: `${setCookies.length} cookie(s) and ${trackerNames.length} tracker(s) run with no readable cookie policy declaring them. Undeclared cookies are a standalone violation.`, evidence: `${setCookies.length} Set-Cookie · ${trackerNames.length} tracker(s) · no cookie policy text`, fix: "Publish a cookie policy with a real inventory and link it from the banner and footer.", gdpr: "ePrivacy + GDPR Art. 13 — cookie transparency" });
    }
    else {
        add(3, 0.8, { id: "cookie-inventory", category: "GDPR specialist", title: "No cookies to declare on the homepage", status: "pass", severity: "ok", detail: "No cookies or trackers on the homepage, so no inventory is owed here — inner pages still need checking.", evidence: "0 cookies · 0 trackers · no cookie policy text", fix: "Publish the inventory before the first analytics tool goes live.", gdpr: "ePrivacy + GDPR Art. 13 — cookie transparency" });
    }
    const identitySignals = [
        /p\.?\s?iva|partita iva|vat (id|no|number)|ust-id|umsatzsteuer/i,
        /\b(s\.?r\.?l\.?|s\.?p\.?a\.?|ltd\.?|limited|gmbh|inc\.?|llc|s\.?a\.?s\.?|b\.?v\.?)\b/i,
        /\b(via|viale|piazza|corso|street|strasse|straße|avenue|road)\s+[a-zà-ÿ]/i,
    ].filter((p) => p.test(`${homeText} ${privacyText}`)).length;
    if (identitySignals >= 2) {
        add(3, 1, { id: "controller-identity", category: "GDPR specialist", title: "Controller identity is public", status: "pass", severity: "ok", detail: "Legal identity signals (company form, VAT, address) are visible — visitors and regulators can tell exactly who is responsible.", evidence: `${identitySignals} identity signal type(s) in homepage/policy text`, fix: "Keep the legal name, address and VAT identical across footer, policy and invoices.", gdpr: "GDPR Art. 13(1)(a) — controller identity" });
    }
    else if (identitySignals === 1) {
        add(3, 0.5, { id: "controller-identity", category: "GDPR specialist", title: "Controller identity is thin", status: "warn", severity: "low", detail: "Only one legal-identity signal was found. AI-built sites often hide behind a brand name with no legal entity, address or VAT anywhere.", evidence: "1 identity signal type in homepage/policy text", fix: "Publish legal name, registered address and VAT in the footer and privacy policy.", gdpr: "GDPR Art. 13(1)(a) — controller identity" });
    }
    else {
        add(3, 0.1, { id: "controller-identity", category: "GDPR specialist", title: "No legal identity found", status: "fail", severity: "medium", detail: "No company form, VAT number or address was found on the homepage or in the policy. Anonymous processing is itself a transparency violation — and it kills trust and payment-provider checks.", evidence: "0 identity signals in homepage/policy text", fix: "Publish the controller's legal name, address and VAT; mirror them in the privacy policy.", gdpr: "GDPR Art. 13(1)(a) — controller identity" });
    }
    const finalScore = Math.max(0, Math.min(100, Math.round((earned / Math.max(1, maxPoints)) * 100)));
    const grade = finalScore >= 90 ? "A" : finalScore >= 75 ? "B" : finalScore >= 55 ? "C" : finalScore >= 35 ? "D" : "F";
    const order = { critical: 0, high: 1, medium: 2, low: 3, ok: 4 };
    findings.sort((a, b) => order[a.severity] - order[b.severity]);
    return {
        ok: true,
        error: null,
        domain: host,
        finalUrl: site.finalUrl,
        score: finalScore,
        grade,
        problems: findings.filter((f) => f.status !== "pass").length,
        findings,
        meta: {
            statusCode: site.status,
            responseMs: site.ms,
            server,
            cookies: setCookies.length,
            trackers: trackerNames,
            https: site.https,
            scannedAt: new Date().toISOString(),
            cached: false,
            checks: findings.length,
            thirdParties,
            dnsDomain: dns.domain,
        },
    };
}

/* ---------- Scan entry points ---------- */

const cache = new Map(); // host -> { at, result }, 60s, per instance

/** Full 45-check scan. Server-side only: findings carry detail,
 *  evidence, fixes and GDPR mapping — never send this to a browser.
 *  Throws Error with a visitor-readable message on refusal. */
export async function scanSite45(input) {
  const host = publicHostname(String(input || "").trim().slice(0, 300));
  if (!host) {
    throw new Error("Enter a valid public domain, for example yourcompany.com (no IP addresses or local network names).");
  }
  const hit = cache.get(host);
  if (hit && Date.now() - hit.at < 60_000) {
    return { ...hit.result, meta: { ...hit.result.meta, cached: true } };
  }
  // Refuse private/unresolvable hosts up front with a specific error;
  // every probe below re-validates its own target per hop anyway.
  await assertPublicHost(host);
  const [site, base] = await Promise.all([fetchSite(host), publicProbes(host)]);
  if (!site) {
    throw new Error(`We could not reach ${host}. Check the domain is correct and the site is online, then try again.`);
  }
  const [legal, sourceMaps] = await Promise.all([
    legalProbes(site.html, site.finalUrl),
    sourceMapProbes(site.html, site.finalUrl),
  ]);
  const result = analyze(host, site, { ...base, legal, sourceMaps });
  if (result.findings.length !== 45 || result.meta.checks !== 45) {
    throw new Error("Scanner internal error: expected 45 checks.");
  }
  cache.set(host, { at: Date.now(), result });
  return result;
}

/** Space-shaped public teaser: real score, counts by severity and
 *  category, up to two example findings (the least severe, title
 *  only), every other problem a locked generic row. Detail, evidence,
 *  fixes and GDPR mapping never leave the server. */
export function teaser45(full) {
  const problems = full.findings.filter((f) => f.status !== "pass");
  const order = { critical: 0, high: 1, medium: 2, low: 3, ok: 4 };
  const examples = [...problems]
    .sort((a, b) => order[b.severity] - order[a.severity])
    .slice(0, 2);
  const exampleIds = new Set(examples.map((f) => f.id));
  let lockedN = 0;
  const findings = problems.map((f) =>
    exampleIds.has(f.id)
      ? { id: f.id, category: f.category, title: f.title, status: f.status, severity: f.severity, locked: false }
      : { id: `locked-${++lockedN}`, category: f.category, title: "Locked finding", status: f.status, severity: f.severity, locked: true },
  );
  const counts = { critical: 0, high: 0, medium: 0, low: 0, ok: 0 };
  for (const f of full.findings) counts[f.severity] += 1;
  const byCategory = new Map();
  for (const f of full.findings) {
    const row = byCategory.get(f.category) ?? { category: f.category, problems: 0, total: 0 };
    row.total += 1;
    if (f.status !== "pass") row.problems += 1;
    byCategory.set(f.category, row);
  }
  return {
    ok: true, error: null, domain: full.domain, finalUrl: full.finalUrl,
    score: full.score, grade: full.grade, problems: full.problems,
    lockedProblems: lockedN, counts,
    categoryCounts: [...byCategory.values()].sort((a, b) => b.problems - a.problems),
    findings,
    meta: {
      statusCode: full.meta.statusCode, responseMs: full.meta.responseMs,
      cookies: full.meta.cookies, trackers: full.meta.trackers.length,
      https: full.meta.https, scannedAt: full.meta.scannedAt,
      cached: full.meta.cached, checks: full.meta.checks,
      thirdParties: full.meta.thirdParties.length,
      dnsDomain: full.meta.dnsDomain,
    },
  };
}

export function failTeaser45(domain, error) {
  return {
    ok: false, error, domain: String(domain || ""), finalUrl: null,
    score: null, grade: null, problems: 0, lockedProblems: 0,
    counts: { critical: 0, high: 0, medium: 0, low: 0, ok: 0 },
    categoryCounts: [], findings: [],
    meta: {
      statusCode: null, responseMs: null, cookies: 0, trackers: 0,
      https: false, scannedAt: null, cached: false, checks: 0,
      thirdParties: 0, dnsDomain: null,
    },
  };
}

/** Legacy /free-scan teaser shape, same 45-check result: real score,
 *  problem counts by severity/category, up to two examples. */
export function legacyTeaser45(full) {
  const severityCounts = { critical: 0, high: 0, medium: 0, low: 0 };
  const categoryCounts = {};
  for (const f of full.findings) {
    if (f.status === "pass") continue;
    if (severityCounts[f.severity] !== undefined) severityCounts[f.severity]++;
    categoryCounts[f.category] = (categoryCounts[f.category] || 0) + 1;
  }
  const examples = full.findings
    .filter((f) => f.status !== "pass")
    .slice(0, 2)
    .map((f) => ({ severity: f.severity, title: f.title, gdpr: f.gdpr, category: f.category }));
  return {
    domain: full.domain, https: full.meta.https, score: full.score, grade: full.grade,
    problems: full.problems, checkCount: full.meta.checks,
    passing: full.meta.checks - full.problems,
    severityCounts, categoryCounts, examples,
    lockedCount: Math.max(0, full.problems - examples.length),
    scannedAt: full.meta.scannedAt,
    method: "Intensive passive check (45 checks). Free preview shows your real score, problem counts by severity and category, and up to two examples. Full findings, evidence and fixes are unlocked with a specialist.",
  };
}
