import dns from "node:dns/promises";
import net from "node:net";

/* SSRF protections for the passive scanner (lib/scanner45.js).
 *
 * Every outbound probe — homepage, redirect hops, robots.txt,
 * security.txt, OPTIONS, http:// redirect, www/apex twin, legal-page
 * links, source-map files named by the page itself — goes through
 * fetchSafeOnce below, which:
 *   - only allows http:/https: URLs with no embedded credentials;
 *   - only allows public hostnames (publicHostname: real labels + TLD,
 *     no IP literals, no localhost/.local/.internal/.lan/.home);
 *   - resolves the hostname first and refuses if ANY answer is a
 *     private/reserved address (isPrivateIp below);
 *   - never follows redirects itself — the caller re-enters this
 *     function per hop, so each redirect target is re-validated;
 *   - caps time (AbortSignal.timeout) and response size (readCapped).
 *
 * Residual, declared honestly: this is NOT SSRF-proof. The DNS answer
 * checked here and the answer fetch() resolves a moment later can
 * differ (DNS-rebinding TOCTOU): a hostile authoritative server with
 * a zero TTL could flip a public answer to a private one between the
 * check and the connect, and plain fetch() exposes neither the peer
 * IP nor IP pinning to close that gap. The Space original mitigated
 * this with a privileged handler re-checking DNS after the fetch and
 * discarding flipped results; that handler does not exist on Vercel.
 * What bounds the impact here: only GET/OPTIONS, no credentials, no
 * request body, response bodies capped and never returned to the
 * browser (only derived findings), and private hostnames/IP literals
 * refused outright. */

/** Validate a public hostname. Returns null when not acceptable.
 *  Ported verbatim from the Space server/src/public-host.ts. */
export function publicHostname(raw) {
  let host = String(raw || "").trim().toLowerCase();
  if (!host) return null;
  if (!/^[a-z][a-z0-9+.-]*:\/\//.test(host)) host = `https://${host}`;
  let url;
  try {
    url = new URL(host);
  } catch {
    return null;
  }
  const h = url.hostname.toLowerCase().replace(/\.$/, "");
  if (!h.includes(".")) return null;
  if (h === "localhost" || h.endsWith(".localhost") || h.endsWith(".local") || h.endsWith(".internal") || h.endsWith(".lan") || h.endsWith(".home")) return null;
  // No IP literals (v4 or v6): public names only, blocks private-range probing.
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(":")) return null;
  if (!/^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/.test(h)) return null;
  const tld = h.split(".").pop() ?? "";
  if (!/^[a-z]{2,}$/.test(tld)) return null;
  return h;
}

export function isPublicUrl(url) {
  return publicHostname(url.hostname) === url.hostname.toLowerCase().replace(/\.$/, "");
}

/* Private/reserved IP block, reused verbatim from the previous
 * 33-check scanner (task gate: reuse existing protections). Note:
 * the Space's isPublicIp is stricter — it also rejects documentation
 * (192.0.2/198.51.100/203.0.113), benchmarking (198.18/15) and any
 * non-global IPv6. Not adopted here: this machine's resolver returns
 * 198.18.x.x fake-IP answers for public names, so the stricter check
 * would refuse every local scan; on Vercel the same ranges are not
 * routable to internal services. Declared residual, revisit if the
 * deployment network ever routes those ranges internally. */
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
  const h = String(hostname || "").toLowerCase().replace(/\.$/, "");
  if (!h || net.isIP(h) || publicHostname(h) !== h) {
    throw new Error("Only public websites can be scanned. Enter a public domain name, not an IP address or local host.");
  }
  let records;
  try { records = await dns.lookup(h, { all: true }); }
  catch { throw new Error("That domain could not be resolved. Check the spelling and try again."); }
  if (!records.length || records.some((r) => isPrivateIp(r.address))) {
    throw new Error("Only public websites can be scanned.");
  }
}

export async function readCapped(res, cap = 512 * 1024) {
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
  return Buffer.concat(chunks.map((c) => Buffer.from(c))).toString("utf8");
}

/* One validated request, redirects NOT followed: the caller decides
 * per hop and re-enters here, so every redirect target passes the
 * same public-host + public-IP validation. Throws on refusal,
 * network error or timeout; body is size-capped. */
export async function fetchSafeOnce(url, { ms = 8000, method = "GET", headers = {}, cap = 512 * 1024 } = {}) {
  const u = new URL(url);
  if (!["http:", "https:"].includes(u.protocol)) throw new Error("Only http and https sites can be scanned.");
  if (u.username || u.password) throw new Error("URLs with embedded credentials cannot be scanned.");
  await assertPublicHost(u.hostname);
  const res = await fetch(u, {
    method, redirect: "manual",
    signal: AbortSignal.timeout(ms),
    headers: { "user-agent": "VIGILA-Passive-Scanner/1.0 (+free site check)", accept: "text/html,*/*", ...headers },
  });
  const body = method === "GET" ? await readCapped(res, cap) : "";
  return { status: res.status, headers: res.headers, body, finalUrl: u.href };
}

