#!/usr/bin/env node
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { scanSite, assertPublicHost, fetchSafe } from "../lib/scanner.js";
import { renderHtmlReport } from "../lib/report.js";
import { runSandbox } from "../sandbox/scenarios.js";
import { makeCliReport, shouldFail } from "../lib/cli-output.js";
// Single CLI text rendering of the official two-wing mark, traced from the
// alpha channel of assets/vigila-logo.png (exact supplied logo). Do not redraw.
const MARK=["▐▖                                ▗▌", "▐█▙▖                            ▗▟█▌", "▐███▄                          ▄███▌", "▐█████▖                      ▗█████▌", "▐██████▌                    ▐██████▌", "▐██████▌                    ▐██████▌", "▐██████▌                    ▐██████▌", "▐██████▌                    ▐██████▌", "▐███████▙▖                ▗▟███████▌", "▐█████████▙▖            ▗▟█████████▌", "▝▀██████████▙▖        ▗▟██████████▀", "   ▀▜█████████▌      ▐█████████▛▀", "     ▝▜███████▌      ▐███████▀▘", "        ▀█████▌      ▐█████▀", "          ▝▜██▌      ▐██▛▘", "            ▝▀▘      ▝▛▘"];
const logo=()=>process.stdout.isTTY?`\x1b[38;2;255;107;0m${MARK.join("\n")}\x1b[0m\n`:`${MARK.join("\n")}\n`;
const VERSION="2.0.0"; const [cmd,arg,...rest]=process.argv.slice(2);
const flags=new Set(rest.filter(x=>x.startsWith("--")&&!x.includes("=")));
const opt=n=>{const e=rest.find(x=>x.startsWith(`--${n}=`)); if(e)return e.slice(n.length+3); const i=rest.indexOf(`--${n}`); return i>=0?rest[i+1]:null;};
const json=flags.has("--json"); const full=flags.has("--full")||!flags.has("--teaser");
function help(){console.log(logo()+`vigila@shield\nVIGILA CLI ${VERSION} — GDPR Scanner Specialist
Passive and safe: no exploitation, brute force, login attempts or form submission.

Usage:
  vigila scan <domain> [--full|--teaser] [--json] [--json-file report.json]
           [--html report.html] [--out directory] [--fail-under 70] [--fail-on critical|high|medium|low]
  vigila headers <domain> [--json]
  vigila dns <domain> [--json]
  vigila sandbox [scenario]
  vigila --help | --version

44 checks: TLS, headers, cookies, trackers/CMP, privacy/terms/cookie pages, forms,
mixed content, scripts/external hosts, security.txt, robots/sitemap, CORS and DNS
SPF/DMARC/DKIM/MX/CAA/CNAME/MTA-STS/TLS-RPT.
Only scan sites you own or are authorised to test.`);}
async function doh(name,type){try{const r=await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(name)}&type=${type}`,{headers:{accept:"application/dns-json"},signal:AbortSignal.timeout(5000)});const j=await r.json();return (j.Answer||[]).map(a=>String(a.data).replace(/^"|"$/g,""));}catch{return[];}}
const hostOf=v=>{
 const raw=String(v||"").trim();
 if(!raw)throw new Error("Enter a public domain name.");
 let u; try{u=new URL(/^https?:\/\//i.test(raw)?raw:"https://"+raw);}catch{throw new Error("Enter a valid website address.");}
 if(!["http:","https:"].includes(u.protocol)||u.username||u.password)throw new Error("Only public HTTP/HTTPS URLs without credentials are supported.");
 if((u.protocol==="https:"&&u.port&&u.port!=="443")||(u.protocol==="http:"&&u.port&&u.port!=="80"))throw new Error("Custom ports are not supported.");
 return u.hostname;};
try{
 if(!cmd||cmd==="--help"||cmd==="-h")help();
 else if(cmd==="--version"||cmd==="-v")console.log(VERSION);
 else if(cmd==="sandbox")await runSandbox(arg||"all");
 else if(cmd==="scan"){
  if(!arg)throw new Error("Usage: vigila scan <domain>");
  console.error(`VIGILA scanning ${arg} (passive, 44 checks) …`);
  const r=await scanSite(arg); const outDir=opt("out"); let htmlPath=opt("html"); let jsonPath=opt("json-file");
  const report=makeCliReport(r,{full,generatedAt:r.scannedAt||new Date().toISOString()});
  const fullReport=makeCliReport(r,{full:true,generatedAt:r.scannedAt||new Date().toISOString()});
  if(outDir){await mkdir(outDir,{recursive:true});const safe=r.domain.replace(/[^a-z0-9.-]/gi,"_");
   htmlPath||=path.join(outDir,`vigila-${safe}.html`); jsonPath||=path.join(outDir,`vigila-${safe}.json`);}
  if(htmlPath){await mkdir(path.dirname(path.resolve(htmlPath)),{recursive:true});
   await writeFile(htmlPath,await renderHtmlReport(r),"utf8");console.error(`HTML report: ${htmlPath}`);}
  if(jsonPath){await mkdir(path.dirname(path.resolve(jsonPath)),{recursive:true});
   await writeFile(jsonPath,JSON.stringify(makeCliReport(r,{full:true,generatedAt:r.scannedAt||new Date().toISOString()}),null,2)+"\n","utf8");console.error(`JSON report: ${jsonPath}`);}
  if(json){console.log(JSON.stringify(report,null,2));}
  else{console.log(`\nVIGILA GDPR scan — ${r.domain}`);
   console.log(`Score: ${r.score}/100  Grade: ${r.grade}  Failed: ${r.problems}/${r.checkCount}`);
   for(const [cat,v] of Object.entries(r.categoryScores))console.log(`  ${cat.padEnd(20)} ${String(v.percent).padStart(3)}%  (${v.failed} failed)`);
   const shown=full?r.checks:r.checks.filter(c=>!c.ok).slice(0,2);
   console.log(full?"\nChecks:":"\nTop findings (use --full for all):");
   for(const c of shown)console.log(` [${c.ok?"PASS":c.severity.toUpperCase()}] ${c.title}${c.ok?"":` — ${c.fix}`}`);
   console.log(`\nTLS: ${r.inventory.tls.protocol||"unavailable"} · expires in ${r.inventory.tls.daysRemaining??"?"} days`);
   console.log(`Trackers: ${r.inventory.trackers.join(", ")||"none"} · CMP: ${r.inventory.consentPlatforms.join(", ")||"none detected"}`);
   console.log(`Forms: ${r.inventory.forms.length} · Cookies: ${r.inventory.cookies.length} · External hosts: ${r.inventory.externalHosts.length}`);}
  const failUnder=opt("fail-under")===null?0:Number(opt("fail-under"));
  if(!Number.isFinite(failUnder)||failUnder<0||failUnder>100)throw new Error("--fail-under must be a number from 0 to 100.");
  const failOn=opt("fail-on"); if(failOn&&!["critical","high","medium","low"].includes(failOn))throw new Error("--fail-on must be critical, high, medium or low.");
  if(shouldFail(fullReport,{failUnder,failOn}))process.exitCode=2;
 }
 else if(cmd==="headers"){
  if(!arg)throw new Error("Usage: vigila headers <domain>");
  const host=hostOf(arg);await assertPublicHost(host);
  const {res,finalUrl}=await fetchSafe("https://"+host+"/",8000);
  const keys=["strict-transport-security","content-security-policy","x-frame-options","x-content-type-options","referrer-policy","permissions-policy","cross-origin-opener-policy","cross-origin-resource-policy","cache-control"];
  const out={domain:host,finalUrl,status:res.status,headers:Object.fromEntries(keys.map(k=>[k,res.headers.get(k)||null]))};
  try{await res.body?.cancel();}catch{}
  if(json)console.log(JSON.stringify(out,null,2));
  else{console.log(`HTTP ${out.status} · ${out.finalUrl}`);for(const [k,v] of Object.entries(out.headers))console.log(`${v?"[OK]  ":"[MISS]"} ${k}${v?": "+v.slice(0,160):""}`);}
 }
 else if(cmd==="dns"){
  if(!arg)throw new Error("Usage: vigila dns <domain>");
  const host=hostOf(arg);await assertPublicHost(host);const root=host.split(".").slice(-2).join(".");
  const [txt,dmarc,mx,caa,dkim,mta,tlsrpt]=await Promise.all([doh(root,"TXT"),doh("_dmarc."+root,"TXT"),doh(root,"MX"),doh(root,"CAA"),doh("google._domainkey."+root,"TXT"),doh("_mta-sts."+root,"TXT"),doh("_smtp._tls."+root,"TXT")]);
  const out={domain:host,spf:txt.filter(x=>x.includes("v=spf1")),dmarc,mx,caa,dkimGoogle:dkim,mtaSts:mta,tlsRpt:tlsrpt};
  if(json)console.log(JSON.stringify(out,null,2));
  else{console.log("SPF:",out.spf.join(" ")||"MISSING");console.log("DMARC:",dmarc.join(" ")||"MISSING");
   console.log("DKIM google:",dkim.length?"present":"not found on google selector");console.log("MX:",mx.join(", ")||"none");
   console.log("CAA:",caa.join(", ")||"MISSING");console.log("MTA-STS:",mta.join(" ")||"missing");console.log("TLS-RPT:",tlsrpt.join(" ")||"missing");}
 }
 else{help();process.exitCode=1;}
}catch(e){console.error("Error:",e.message);process.exitCode=1;}
