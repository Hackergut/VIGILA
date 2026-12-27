import dns from "node:dns/promises";
import net from "node:net";
import http from "node:http";
import https from "node:https";

// VIGILA GDPR specialist scanner: passive checks only. Every outbound target is DNS-pinned.

export function isPrivateIp(ip) {
  if (net.isIPv4(ip)) {
    const [a,b,c,d] = ip.split(".").map(Number);
    return a===0 || a===10 || a===127 || a>=224 ||
      (a===100 && b>=64 && b<=127) ||
      (a===169 && b===254) ||
      (a===172 && b>=16 && b<=31) ||
      (a===192 && (b===0 || b===168)) ||
      (a===192 && b===0 && c===2) ||
      (a===192 && b===88 && c===99) ||
      (a===198 && (b===18 || b===19 || b===51 && c===100)) ||
      (a===203 && b===0 && c===113) ||
      (a===255 && b===255 && c===255 && d===255);
  }
  if (!net.isIPv6(ip)) return true;
  // Permit only global-unicast 2000::/3, excluding special-purpose/tunnel/documentation ranges.
  const parts = ip.toLowerCase().split(":");
  const first = Number.parseInt(parts[0] || "0", 16);
  if (first < 0x2000 || first > 0x3fff) return true;
  if (parts[0] === "2001" && (parts[1] === "db8" || Number.parseInt(parts[1] || "0", 16) <= 0x01ff)) return true;
  if (parts[0] === "2002" || parts[0] === "3fff") return true; // 6to4 and IPv6 documentation ranges
  return false;
}

function isPublicHostname(host) {
  if (!host || host.length > 253 || net.isIP(host)) return false;
  if (host === "localhost" || host.endsWith(".localhost") ||
      [".local", ".internal", ".lan", ".home", ".test", ".invalid"].some(s => host.endsWith(s))) return false;
  const labels = host.split(".");
  if (labels.length < 2 || labels.some(label =>
    label.length < 1 || label.length > 63 ||
    !/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label))) return false;
  return /^[a-z]{2,63}$/.test(labels.at(-1));
}

export async function resolvePublicHost(hostname, lookup = dns.lookup) {
  const host = String(hostname || "").trim().toLowerCase().replace(/\.$/, "");
  if (!isPublicHostname(host)) {
    throw new Error("Only public websites can be scanned. Enter a valid public domain name, not an IP address or local host.");
  }
  let records;
  try {
    records = await lookup(host, { all: true, verbatim: true });
  } catch {
    throw new Error("That domain could not be resolved. Check the spelling and try again.");
  }
  if (!Array.isArray(records) || records.length === 0 ||
      records.some(record => !record?.address || isPrivateIp(record.address))) {
    throw new Error("Only public websites can be scanned.");
  }
  return records.map(record => ({
    address: record.address,
    family: record.family || (net.isIPv6(record.address) ? 6 : 4),
  }));
}

// The HTTP client must use this resolver callback instead of resolving the hostname again.
export function createPinnedLookup(record) {
  return (_hostname, options, callback) => {
    if (typeof options === "function") {
      callback = options;
      options = {};
    }
    if (options?.all) {
      callback(null, [{ address: record.address, family: record.family }]);
    } else {
      callback(null, record.address, record.family);
    }
  };
}

export async function assertPublicHost(hostname) {
  await resolvePublicHost(hostname);
}

async function requestPinned(url, method, record, ms, maxBytes = 512 * 1024) {
  const transport = url.protocol === "https:" ? https : http;
  const requestOptions = {
    method,
    agent: false,
    lookup: createPinnedLookup(record),
    headers: {
      "user-agent": "VIGILA-Passive-Scanner/1.0 (+free site check)",
      accept: "text/html,*/*",
    },
  };
  if (url.protocol === "https:") requestOptions.servername = url.hostname;

  return new Promise((resolve, reject) => {
    let settled = false;
    const req = transport.request(url, requestOptions, incoming => {
      const chunks = [];
      let total = 0;
      const finish = () => {
        if (settled) return;
        settled = true;
        const headers = new Headers();
        for (const [name, raw] of Object.entries(incoming.headers)) {
          if (raw === undefined || name.toLowerCase() === "set-cookie") continue;
          for (const value of Array.isArray(raw) ? raw : [raw]) headers.append(name, String(value));
        }
        const rawCookies = incoming.headers["set-cookie"];
        for (const cookie of Array.isArray(rawCookies) ? rawCookies : rawCookies ? [rawCookies] : []) {
          headers.append("set-cookie", cookie);
        }
        const status = incoming.statusCode || 502;
        const body = [204, 205, 304].includes(status) ? null : Buffer.concat(chunks);
        resolve(new Response(body, { status, headers }));
      };
      incoming.on("data", chunk => {
        if (settled) return;
        const remaining = maxBytes - total;
        if (remaining > 0) {
          const part = chunk.length > remaining ? chunk.subarray(0, remaining) : chunk;
          chunks.push(part);
          total += part.length;
        }
        if (chunk.length > remaining) {
          finish();
          incoming.destroy();
        }
      });
      incoming.on("end", finish);
      incoming.on("error", error => {
        if (!settled) {
          settled = true;
          reject(error);
        }
      });
    });
    req.setTimeout(ms, () => req.destroy(new Error("Request timed out.")));
    req.on("error", error => {
      if (!settled) {
        settled = true;
        reject(error);
      }
    });
    req.end();
  });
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

export async function fetchSafe(url, ms = 8000, method = "GET") {
  let current = url;
  for (let hop = 0; hop <= 3; hop++) {
    const u = new URL(current);
    u.hostname = u.hostname.replace(/\.$/, "");
    if (!["http:","https:"].includes(u.protocol)) throw new Error("Only http and https sites can be scanned.");
    if (u.username || u.password) throw new Error("URLs with embedded credentials cannot be scanned.");
    if ((u.protocol === "https:" && u.port && u.port !== "443") ||
        (u.protocol === "http:" && u.port && u.port !== "80")) {
      throw new Error("Custom ports are not supported. Scan the public website on its standard HTTP or HTTPS port.");
    }
    const records = await resolvePublicHost(u.hostname);
    const res = await requestPinned(u, method, records[0], ms);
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
  "doubleclick.net","adsbygoogle","plausible.io/js","matomo","analytics.twitter.com","static.ads-twitter.com",
  "bat.bing.com","analytics.tiktok.com","px.ads.linkedin.com","snapchat.com","pinterest.com","criteo.com",
  "taboola.com","outbrain.com","quantserve.com","scorecardresearch.com","newrelic.com","sentry.io","intercom.io",
  "crisp.chat","tawk.to","drift.com","hubspot.com","marketo.net","pardot.com","youtube-nocookie.com","youtube.com/embed",
  "player.vimeo.com","fonts.googleapis.com","fonts.gstatic.com","use.typekit.net"];


export function parseCookie(cookie) {
  const parts=String(cookie).split(";").map(x=>x.trim());
  const [name]=parts[0].split("=");
  const attrs={};
  for(const part of parts.slice(1)){const i=part.indexOf("="); if(i>0) attrs[part.slice(0,i).toLowerCase()]=part.slice(i+1); else attrs[part.toLowerCase()]=true;}
  let lifetimeDays=null;
  if(attrs["max-age"]!==undefined && Number.isFinite(Number(attrs["max-age"]))) lifetimeDays=Math.round(Number(attrs["max-age"])/86400);
  else if(attrs.expires){const t=Date.parse(attrs.expires); if(Number.isFinite(t)) lifetimeDays=Math.round((t-Date.now())/86400000);}
  return {name:name||"(unnamed)",secure:Boolean(attrs.secure),httpOnly:Boolean(attrs.httponly),
    sameSite:typeof attrs.samesite==="string"?attrs.samesite:null,path:attrs.path||null,domain:attrs.domain||null,lifetimeDays};
}
export function stripHtml(html){return String(html).replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ")
  .replace(/<[^>]+>/g," ").replace(/&nbsp;/gi," ").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim();}
async function tlsProbe(hostname){
  let records;
  try { records = await resolvePublicHost(hostname); }
  catch (error) { return { reachable: false, error: error.message }; }
  return new Promise(resolve=>{
    let done=false; const finish=v=>{if(!done){done=true;resolve(v);}};
    const req=https.get({hostname,port:443,path:"/",servername:hostname,agent:false,
      lookup:createPinnedLookup(records[0]),timeout:6000,
      headers:{"user-agent":"VIGILA-Passive-Scanner/2.0"}},res=>{
      const socket=res.socket; const cert=socket.getPeerCertificate?.(true)||{};
      const issuer=cert?.issuer?.O||cert?.issuer?.CN||null;
      const proxied=/Hatch Sandbox Egress CA/i.test(`${issuer} ${cert?.issuer?.CN||""}`);
      const validTo=cert?.valid_to?new Date(cert.valid_to):null;
      finish({reachable:true,authorized:Boolean(socket.authorized),authorizationError:socket.authorizationError||null,
        protocol:socket.getProtocol?.()||null,cipher:socket.getCipher?.()?.name||null,issuer,
        subject:cert?.subject?.CN||null,validFrom:proxied?null:(cert?.valid_from||null),
        validTo:proxied?null:(cert?.valid_to||null),
        daysRemaining:proxied||!validTo?null:Math.floor((validTo-Date.now())/86400000),
        subjectAltName:cert?.subjectaltname||null,fingerprint256:proxied?null:(cert?.fingerprint256||null),
        proxied,note:proxied?"Local egress proxy presented its own certificate; expiry not verified from this network.":null});
      res.resume(); res.on("end",()=>finish({reachable:true}));
    });
    req.on("timeout",()=>req.destroy(new Error("TLS timeout")));
    req.on("error",e=>finish({reachable:false,error:e.message}));
  });
}
function parseForms(html,base){
  return [...html.matchAll(/<form\b([^>]*)>([\s\S]*?)<\/form>/gi)].slice(0,30).map((m,i)=>{
    const attrs=m[1],body=m[2];
    const get=n=>(attrs.match(new RegExp(n+'\\s*=\\s*["\']([^"\']*)["\']',"i"))||[])[1]||null;
    const fields=[...body.matchAll(/<(?:input|select|textarea)\b([^>]*)>/gi)].map(f=>{
      const a=f[1],g=n=>(a.match(new RegExp(n+'\\s*=\\s*["\']([^"\']*)["\']',"i"))||[])[1]||null;
      return {type:(g("type")||"text").toLowerCase(),name:g("name"),autocomplete:g("autocomplete"),required:/\brequired\b/i.test(a)};
    });
    let action=get("action"); try{action=action?new URL(action,base).href:base;}catch{}
    const personal=fields.filter(f=>/email|name|phone|tel|address|birth|iban|card|password|user/i.test(`${f.type} ${f.name||""} ${f.autocomplete||""}`));
    return {index:i+1,method:(get("method")||"GET").toUpperCase(),action,fields:fields.length,
      personalFields:personal.map(f=>f.name||f.type),hasPassword:fields.some(f=>f.type==="password"),
      hasConsentCheckbox:/type=["']checkbox["']/i.test(body)&&/(consent|privacy|agree|accept|gdpr|marketing)/i.test(stripHtml(body)),
      privacyLinked:/privacy/i.test(body),autocompleteOff:/autocomplete=["']off["']/i.test(attrs)};
  });
}

const cache = new Map(); // hostname -> {at, result}, 60s

export async function scanSite(input) {
  let raw = String(input||"").trim().slice(0, 300);
  if (!raw) throw new Error("Enter your website address.");
  if (!/^https?:\/\//i.test(raw)) raw = "https://" + raw;
  let start;
  try { start = new URL(raw); } catch { throw new Error("That does not look like a valid website address."); }
  if (start.username || start.password) throw new Error("URLs with embedded credentials cannot be scanned.");
  if ((start.protocol === "https:" && start.port && start.port !== "443") ||
      (start.protocol === "http:" && start.port && start.port !== "80")) {
    throw new Error("Custom ports are not supported. Scan the public website on its standard HTTP or HTTPS port.");
  }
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
  const [sec, robots, sitemapP, httpP, optionsP, spfD, dmarcD, mxD, caaD, cnameD, tlsInfo, dkimGoogle, dkimSelector1, dkimSelector2, dkimDefault, mtaStsD, tlsRptD] = await Promise.all([
    probe(new URL("/.well-known/security.txt", final).href),
    probe(new URL("/robots.txt", final).href),
    probe(new URL("/sitemap.xml", final).href),
    probe("http://" + final.host + "/"),
    probe(final.href, 4000, "OPTIONS"),
    doh(rootDomain, "TXT"), doh("_dmarc." + rootDomain, "TXT"),
    doh(rootDomain, "MX"), doh(rootDomain, "CAA"), doh(final.hostname, "CNAME"), tlsProbe(final.hostname),
    doh("google._domainkey."+rootDomain,"TXT"), doh("selector1._domainkey."+rootDomain,"TXT"),
    doh("selector2._domainkey."+rootDomain,"TXT"), doh("default._domainkey."+rootDomain,"TXT"),
    doh("_mta-sts."+rootDomain,"TXT"), doh("_smtp._tls."+rootDomain,"TXT"),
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


  const anchorLinks=[...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/gi)].map(m=>{
    const href=(m[1].match(/href\s*=\s*["']([^"']+)["']/i)||[])[1]||"";
    let url=null; try{url=new URL(href,final).href;}catch{}
    return {href,url,text:stripHtml(m[2]).slice(0,120)};
  }).filter(x=>x.url);
  const sameSite=u=>{try{const x=new URL(u);return x.hostname===final.hostname||x.hostname.endsWith("."+rootDomain);}catch{return false;}};
  const findLegal=(re)=>anchorLinks.filter(l=>sameSite(l.url)).map(l=>{
      let score=0; try{const u=new URL(l.url); if(re.test(u.pathname))score+=10; if(u.hash&&u.pathname==="/")score-=5;}catch{}
      if(re.test(l.text))score+=3; if(re.test(l.href))score+=2; return {l,score};
    }).filter(x=>x.score>=3).sort((a,b)=>b.score-a.score)[0]?.l.url||null;
  const legalUrls={privacy:findLegal(/privacy|data-protection|datenschutz|informativa/i),
    terms:findLegal(/terms|conditions|termini|condizioni/i),
    cookie:findLegal(/cookie/i)};
  const legalPages={};
  await Promise.all(Object.entries(legalUrls).map(async([kind,url])=>{
    if(!url){legalPages[kind]={url:null,reachable:false,signals:{}};return;}
    const page=await probe(url,6000); const text=stripHtml(page.body); const low=text.toLowerCase();
    const signals=kind==="privacy"?{
      controller:/data controller|controller|titolare del trattamento|responsabile del trattamento/.test(low),
      contact:/contact|email|@|contatt/.test(low),purposes:/purpose|why we|finalit/.test(low),
      legalBasis:/legal basis|lawful basis|base giuridica/.test(low),rights:/your rights|right to|diritti|access|erasure|portability/.test(low),
      retention:/retention|how long|conservazione|periodo/.test(low),processors:/processor|sub-processor|third part|fornitor|responsabili esterni/.test(low),
      transfers:/international transfer|outside the (eea|eu)|trasferiment/.test(low),dpo:/data protection officer|\bdpo\b|responsabile della protezione/.test(low),
      complaint:/supervisory authority|complaint|garante|reclamo/.test(low)}:
      kind==="terms"?{provider:/company|provider|operator|societ|gestore/.test(low),liability:/liability|responsabilit/.test(low),
      governingLaw:/governing law|jurisdiction|legge applicabile|foro/.test(low),changes:/changes to|modifiche/.test(low)}:{
      purposes:/purpose|finalit|analytics|marketing|essential|necessary/.test(low),duration:/duration|expiry|expires|durata|scadenza/.test(low),
      thirdParties:/third part|provider|terze parti|fornitor/.test(low),manage:/manage|preferences|withdraw|revoca|gestisci/.test(low)};
    legalPages[kind]={url,finalUrl:page.finalUrl,status:page.status,reachable:page.status>=200&&page.status<400,
      words:text?text.split(/\s+/).length:0,signals,signalScore:Object.values(signals).filter(Boolean).length,signalTotal:Object.keys(signals).length};
  }));
  const forms=parseForms(html,final.href);
  const resourceHosts=[...html.matchAll(/<(?:script|link|img|iframe|source|video|audio)\b[^>]+(?:src|href)=["'](https?:\/\/[^"']+)["']/gi)]
    .map(m=>{try{return new URL(m[1]).hostname;}catch{return null;}}).filter(Boolean);
  const externalHosts=[...new Set(resourceHosts.filter(x=>x!==final.hostname))].sort();
  const iframeHosts=[...html.matchAll(/<iframe\b[^>]+src=["'](https?:\/\/[^"']+)["']/gi)]
    .map(m=>{try{return new URL(m[1]).hostname;}catch{return null;}}).filter(x=>x&&x!==final.hostname);
  const cmpNames=[["OneTrust",/onetrust|optanon/i],["Cookiebot",/cookiebot/i],["Iubenda",/iubenda/i],
    ["Usercentrics",/usercentrics/i],["Didomi",/didomi/i],["CookieYes",/cookieyes/i],["Osano",/osano/i],
    ["Complianz",/complianz/i],["Borlabs",/borlabs/i]].filter(([,re])=>re.test(html)).map(([n])=>n);
  const cookieDetails=cookies.map(parseCookie);
  const dkimRecords=[["google",dkimGoogle],["selector1",dkimSelector1],["selector2",dkimSelector2],["default",dkimDefault]]
    .filter(([,d])=>d.answers.some(a=>/v=DKIM1|k=rsa|p=/i.test(a))).map(([selector])=>selector);
  const securityTxt={present:hasSecurityTxt,contact:(sec.body.match(/^Contact:\s*(.+)$/im)||[])[1]||null,
    expires:(sec.body.match(/^Expires:\s*(.+)$/im)||[])[1]||null,policy:(sec.body.match(/^Policy:\s*(.+)$/im)||[])[1]||null};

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
  const categories={https:"Transport",redirect:"Transport",tlsvalidity:"Transport",tlsprotocol:"Transport",hsts:"Transport",hstsquality:"Transport",mixed:"Transport",
    csp:"Browser security",cspquality:"Browser security",clickjacking:"Browser security",nosniff:"Browser security",referrer:"Browser security",permissions:"Browser security",coop:"Browser security",cors:"Browser security",cache:"Browser security",
    cookies:"Cookies & consent",trackers:"Cookies & consent",consent:"Cookies & consent",reject:"Cookies & consent",cmp:"Cookies & consent",cookiepolicy:"Cookies & consent",
    privacy:"Transparency",privacycontent:"Transparency",terms:"Transparency",termscontent:"Transparency",
    forms:"Forms & data",formsprivacy:"Forms & data",secrets:"Exposure",sourcemap:"Exposure",disclosure:"Exposure",sri:"Supply chain",scripts:"Supply chain",external:"Supply chain",
    securitytxt:"Governance",securitytxtquality:"Governance",robots:"Governance",sitemap:"Governance",spf:"Email & DNS",dmarc:"Email & DNS",dkim:"Email & DNS",mx:"Email & DNS",caa:"Email & DNS",cname:"Email & DNS"};
  const check = (id, weight, severity, title, ok, plain, fix, gdpr, evidence="") =>
    checks.push({ id, category:categories[id]||"General", weight, severity, title, ok, plain, fix, gdpr, evidence });

  check("https", 6, "critical", "HTTPS encryption", https,
    https ? "The site is served over an encrypted connection." : "Visitors send data over an unencrypted connection anyone on the network can read.",
    "Serve the site over HTTPS and redirect all HTTP traffic.", "GDPR Art. 32 — security of processing");
  check("csp", 5, "high", "Content-Security-Policy", Boolean(h["content-security-policy"]),
    h["content-security-policy"] ? "A browser policy limits which scripts can run." : "No browser policy limits which scripts can run, so injected code has free rein.",
    "Add a CSP that allowlists only the scripts you trust.", "GDPR Art. 32");
  check("hsts", 5, "high", "HSTS header", Boolean(h["strict-transport-security"]),
    h["strict-transport-security"] ? "Browsers are told to always use the encrypted connection." : "Browsers are not told to always use the encrypted connection, so a first visit can be downgraded.",
    "Add Strict-Transport-Security with a long max-age.", "GDPR Art. 32");
  check("cookies", 5, "high", "Cookie flags", badCookies.length === 0,
    cookies.length === 0 ? "No cookies were set on the homepage." :
      badCookies.length === 0 ? "Cookies carry Secure, HttpOnly and SameSite flags." :
      `${badCookies.length} cookie(s) miss Secure, HttpOnly or SameSite flags, so they can leak or be read by injected scripts.`,
    "Set Secure, HttpOnly and SameSite=Lax (or Strict) on every cookie.", "GDPR Art. 32");
  check("trackers", 5, "high", "Trackers", foundTrackers.length === 0,
    foundTrackers.length === 0 ? "No known third-party trackers detected on the homepage." :
      `Third-party tracking code detected (${foundTrackers.slice(0,3).join(", ")}). If it fires before consent, that is a direct ePrivacy/GDPR exposure.`,
    "Block trackers until the visitor accepts, and list them in your cookie policy.", "ePrivacy + GDPR Art. 6/7 — consent");
  check("clickjacking", 4, "medium", "Clickjacking protection",
    Boolean(h["x-frame-options"]) || (h["content-security-policy"]||"").includes("frame-ancestors"),
    "Another site may embed yours invisibly and trick visitors into clicking.",
    "Add X-Frame-Options or CSP frame-ancestors.", "GDPR Art. 32");
  check("privacy", 4, "high", "Privacy policy", hasPrivacy,
    hasPrivacy ? "A privacy notice is referenced from the homepage." : "No privacy notice is linked from the homepage — visitors cannot know how their data is used.",
    "Publish a privacy policy and link it in the footer.", "GDPR Art. 13/14 — transparency");
  check("consent", 4, "medium", "Consent before tracking", !needsConsent || consentMarkers,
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
  check("forms", 3, "high", "Form safety", !unsafeForm,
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


  check("redirect",2,"high","HTTP to HTTPS redirect",https&&httpRedirectsHttps,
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
  check("dmarc",2,"high","DMARC record",Boolean(dmarc)&&!/p=none/i.test(dmarc),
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

  const hsts=h["strict-transport-security"]||""; const hstsAge=Number((hsts.match(/max-age=(\d+)/i)||[])[1]||0);
  check("tlsvalidity",2,"critical","TLS certificate validity",Boolean(tlsInfo.reachable&&tlsInfo.authorized&&(tlsInfo.proxied||tlsInfo.daysRemaining>14)),
    tlsInfo.proxied?"TLS is trusted through a local egress proxy; certificate expiry could not be verified from this network.":tlsInfo.reachable?`Certificate ${tlsInfo.authorized?"is trusted":"is not trusted"} and expires in ${tlsInfo.daysRemaining} day(s).`:"No TLS service answered on port 443.",
    "Renew/repair the certificate and automate renewal with alerts at 30/14/7 days.","GDPR Art. 32",
    tlsInfo.reachable?`${tlsInfo.issuer||"unknown issuer"} · expires ${tlsInfo.validTo}`:(tlsInfo.error||"unreachable"));
  check("tlsprotocol",1,"high","TLS protocol",Boolean(tlsInfo.reachable&&/TLSv1\.[23]/.test(tlsInfo.protocol||"")),
    tlsInfo.reachable?`Negotiated ${tlsInfo.protocol}.`:"TLS protocol could not be negotiated.",
    "Disable TLS below 1.2; prefer TLS 1.3 with modern ciphers.","GDPR Art. 32",tlsInfo.cipher||"none");
  check("hstsquality",1,"medium","HSTS quality",hstsAge>=15552000,
    hstsAge?`HSTS max-age is ${hstsAge} seconds${/includeSubDomains/i.test(hsts)?" with includeSubDomains":""}.`:"HSTS has no usable max-age.",
    "Use max-age of at least 15552000, includeSubDomains after subdomain audit, preload only when ready.","GDPR Art. 32",hsts||"absent");
  check("coop",1,"low","Cross-Origin-Opener-Policy",Boolean(h["cross-origin-opener-policy"]),
    h["cross-origin-opener-policy"]?"Cross-origin opener isolation is declared.":"No COOP header: cross-origin window access is less restricted.",
    "Add Cross-Origin-Opener-Policy: same-origin where compatible.","GDPR Art. 32",h["cross-origin-opener-policy"]||"absent");
  check("privacycontent",2,"high","Privacy notice completeness",Boolean(legalPages.privacy?.reachable&&legalPages.privacy.signalScore>=6),
    legalPages.privacy?.reachable?`Privacy page contains ${legalPages.privacy.signalScore}/${legalPages.privacy.signalTotal} expected transparency signals (${legalPages.privacy.words} words).`:"Privacy page could not be fetched for content review.",
    "Name the controller/contact, purposes, legal bases, recipients, transfers, retention, rights and complaint route.","GDPR Art. 13/14",
    legalPages.privacy?.url||"no privacy URL found");
  check("termscontent",1,"medium","Terms completeness",Boolean(legalPages.terms?.reachable&&legalPages.terms.signalScore>=2),
    legalPages.terms?.reachable?`Terms page contains ${legalPages.terms.signalScore}/${legalPages.terms.signalTotal} expected signals.`:"Terms page could not be fetched for content review.",
    "Identify the provider, liability, governing law/jurisdiction and change process.","Transparency / consumer law",
    legalPages.terms?.url||"no terms URL found");
  check("formsprivacy",1,"medium","Form privacy safeguards",forms.every(f=>!f.personalFields.length||f.privacyLinked||legalPages.privacy?.reachable),
    forms.length?`${forms.length} form(s) found; ${forms.filter(f=>f.personalFields.length).length} collect personal data.`:"No forms found on the homepage.",
    "Link the privacy notice at collection, minimise fields, avoid sensitive data in GET URLs, separate marketing consent.","GDPR Art. 5/13/25",
    forms.map(f=>`#${f.index} ${f.method} ${f.personalFields.join("|")||"no-personal-fields"}`).join("; ")||"none");
  check("cmp",1,"medium","Consent management",!needsConsent||cmpNames.length>0||consentMarkers,
    cmpNames.length?`Consent platform detected: ${cmpNames.join(", ")}.`:(needsConsent?"No recognised CMP detected; custom consent must be runtime-tested.":"No consent platform needed from homepage evidence."),
    "Use a CMP or equivalent that blocks tags/cookies before opt-in and logs consent.","ePrivacy + GDPR Art. 7",cmpNames.join(", ")||"none detected");
  check("external",1,"low","External resource footprint",externalHosts.length<=12,
    `${externalHosts.length} external resource host(s) are referenced by the homepage.`,
    "Reduce third parties, self-host critical assets, and maintain a processor/sub-processor register.","GDPR Art. 28/32",
    externalHosts.slice(0,12).join(", ")||"none");
  check("dkim",1,"medium","DKIM signing",dkimRecords.length>0,
    dkimRecords.length?`DKIM public key found for selector(s): ${dkimRecords.join(", ")}.`:"No DKIM key found on common selectors (custom selector may exist).",
    "Enable DKIM signing for every sending service and publish the selector records.","GDPR Art. 32 — anti-spoofing",dkimRecords.join(", ")||"common selectors absent");

  check("securitytxtquality",1,"low","security.txt quality",Boolean(securityTxt.present&&securityTxt.expires&&new Date(securityTxt.expires)>new Date()),
    securityTxt.present?`security.txt contact ${securityTxt.contact||"missing"}; expires ${securityTxt.expires||"not declared"}.`:"No valid security.txt to assess.",
    "Declare Contact, Expires and Policy in /.well-known/security.txt and renew before expiry.","GDPR Art. 32 — coordinated disclosure",
    securityTxt.expires||"no Expires field");
  const score = checks.filter(c => c.ok).reduce((a,c) => a + c.weight, 0);
  const grade = score>=90 ? "A" : score>=75 ? "B" : score>=55 ? "C" : score>=35 ? "D" : "F";
  const findings = checks.filter(c => !c.ok)
    .map(c => ({ id:c.id, category:c.category, severity: c.severity, title: c.title, plain: c.plain, fix: c.fix, gdpr: c.gdpr, points: c.weight, evidence: c.evidence }))
    .sort((a,b) => b.points - a.points);

  const result = {
    domain: final.hostname, url: finalUrl, status: res.status, https,
    score, grade, problems: findings.length, findings,
    checks: checks.map(c => ({...c})),
    checkCount: checks.length,
    scannedAt: new Date().toISOString(), scannerVersion:"2.0.0",
    categoryScores:Object.fromEntries([...new Set(checks.map(c=>c.category))].map(cat=>{
      const inCat=checks.filter(c=>c.category===cat); const total=inCat.reduce((a,c)=>a+c.weight,0);
      const earned=inCat.filter(c=>c.ok).reduce((a,c)=>a+c.weight,0);
      return [cat,{earned,total,percent:total?Math.round(earned/total*100):100,failed:inCat.filter(c=>!c.ok).length}];
    })),
    inventory:{headers:h,tls:tlsInfo,cookies:cookieDetails,trackers:foundTrackers,externalHosts,iframeHosts,
      thirdPartyScriptHosts:scriptHosts,forms,legalPages,consentPlatforms:cmpNames,securityTxt,
      robots:{status:robots.status,sitemapDeclared:/sitemap:/i.test(robots.body)},
      sitemap:{status:sitemapP.status,urlCount:(sitemapP.body.match(/<loc>/gi)||[]).length},
      dns:{spf:spf||null,dmarc:dmarc||null,mx:mxD.answers,caa:caaD.answers,cname:cnameD.answers,dkimSelectors:dkimRecords,
        mtaSts:mtaStsD.answers,tlsRpt:tlsRptD.answers},
      http:{status:res.status,finalUrl,httpRedirectsHttps,optionsStatus:optionsP.status,allow:optionsP.headers.allow||null}},
    limitations:["Passive homepage-level review: authenticated areas, APIs, databases, backups, contracts, records of processing, DPIAs and internal access controls require specialist audit.",
      "Static HTML cannot prove whether JavaScript tags fire before consent; verify in a clean browser profile with network recording.",
      "Legal-page signals are completeness indicators, not legal advice or a compliance certification.",
      "DKIM is checked on common selectors only; a custom selector may exist."],
    method: "Passive specialist check: TLS, headers, cookies, trackers/CMP, forms, privacy/terms/cookie pages, scripts/external hosts, mixed content, robots/sitemap, security.txt, OPTIONS/CORS and DNS SPF/DMARC/DKIM/MX/CAA/CNAME/MTA-STS/TLS-RPT. No exploitation, brute force, login attempts or form submission. Cookie and secret values are never shown. Scan only sites you own or are authorised to test.",
  };
  cache.set(key, { at: Date.now(), result });
  return result;
}
