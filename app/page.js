"use client";
import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useSpring, useTransform, AnimatePresence, useReducedMotion } from "motion/react";
import { AsciiHero } from "performative-ui";
import CircuitFlash from "../components/CircuitFlash";
import LiquidAscii from "../components/LiquidAscii";
import Image from "next/image";
import { STACK_ICONS } from "../components/stack-icons";
import { BLOG_POSTS } from "../lib/blog";
import { AI_PROBLEMS, STEPS, TEAM, PLANS, FAQS, STACKS, RISK } from "../components/data";
import { GdprSection, MalwareSection, AttackMap, Eyebrow, fade, Odometer, CopyBtn } from "../components/sections";
import CodeBlock from "../components/CodeBlock";
import DocsEditorial from "../components/DocsEditorial";
import GlyphBackground from "../components/GlyphBackground";
import RiskCharts from "../components/RiskCharts";
import LogoMarquee from "../components/LogoMarquee";
import GridRise from "../components/GridRise";
import { AsciiBanner, AsciiLogo, PromptText } from "../components/Terminal";

async function postLead(payload) {
  const r = await fetch("/api/lead", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || "Could not save your request. Please try again.");
  return d;
}
function Accordion({ items, numbered }) {
  const [open, setOpen] = useState(0);
  return (<div>{items.map(([q, a], i) => (
    <div className={"acc" + (open === i ? " on" : "")} key={q}>
      <button aria-expanded={open === i} onClick={() => setOpen(open === i ? -1 : i)}>
        {numbered ? <span className="num">{String(i + 1).padStart(2, "0")}</span> : <span className="num">+</span>}
        <span>{q}</span><span className="plus">+</span>
      </button>
      <AnimatePresence initial={false}>{open === i && (
        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }} style={{ overflow: "hidden" }}>
          <div className="body">{a}</div>
        </motion.div>)}
      </AnimatePresence>
    </div>))}
  </div>);
}


const SCAN_CHECKS = ["HTTPS encryption", "Content-Security-Policy", "HSTS header", "Cookie flags", "Trackers", "Clickjacking protection", "Privacy policy", "Consent before tracking", "X-Content-Type-Options", "Mixed content", "Script integrity (SRI)", "Form safety", "Referrer-Policy", "Permissions-Policy", "Version disclosure", "security.txt", "HTTP to HTTPS redirect", "CSP quality", "Third-party scripts", "Exposed secrets", "Source maps", "CORS policy", "Cache-Control", "Terms page", "Cookie policy", "Reject-all option", "robots.txt", "Sitemap", "SPF record", "DMARC record", "MX records", "CAA record", "Dangling CNAME"];
function ScanLive({ domain }) {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const t0 = Date.now();
    const iv = setInterval(() => setElapsed((Date.now() - t0) / 1000), 100);
    return () => clearInterval(iv);
  }, []);
  const MIN_SCAN_S = 30;
  const done = Math.min(33, Math.floor((elapsed / MIN_SCAN_S) * 33));
  const pct = elapsed < MIN_SCAN_S ? Math.min(99, Math.floor((elapsed / MIN_SCAN_S) * 100)) : 99;
  const remaining = Math.max(0, Math.ceil(MIN_SCAN_S - elapsed));
  const lines = [
    `$ vigila scan ${domain || "yoursite.com"}`,
    "[SCAN] resolving host · TLS handshake · fetching homepage",
    ...SCAN_CHECKS.slice(0, done).map((c, i) => `[${String(i + 1).padStart(2, "0")}/33] checking ${c} …`),
    done < 33 ? `[SCAN] analysing ${SCAN_CHECKS[done]} …` : "[SCAN] scoring findings · mapping GDPR articles …",
  ];
  return (
    <div className="scan-live" aria-live="polite">
      <div className="scan-live-top">
        <div>
          <div className="hero-score scan-forming">{pct}<span className="hero-score-max">% analysed</span></div>
          <p className="dim" style={{ margin: "6px 0 0" }}>Score forming — {done}/33 checks read · {elapsed.toFixed(1)}s elapsed{remaining > 0 ? ` · ~${remaining}s to your result` : " · finalising your result…"}</p>
        </div>
        <div className="scan-live-timer mono"><span className="warn">● LIVE</span><br />{elapsed.toFixed(1)}s / 30s</div>
      </div>
      <div className="hero-bar" aria-hidden="true"><i style={{ width: pct + "%", transition: "width .3s ease" }} /></div>
      <div className="scan-live-grid">
        <div className="scan-live-term mono">
          {lines.slice(-7).map((l, i) => <div key={i} className={l.startsWith("$") ? "ssh-cmd" : "dim"}>{l}</div>)}
          <span className="caret" />
        </div>
        <ul className="hero-checks scan-live-checks">
          {SCAN_CHECKS.map((c, i) => (
            <li key={c} className={i < done ? "scan-done" : i === done ? "scan-now" : "scan-wait"}>
              <span aria-hidden="true">{i < done ? "✓" : i === done ? "◉" : "·"}</span>{c}
            </li>))}
        </ul>
      </div>
      <p className="scan-fomo">Attackers find these flaws automatically. So do regulators.</p>
    </div>
  );
}

export default function Page() {
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 24 });
  const heroY = useTransform(scrollYProgress, [0, 0.12], [0, reduced ? 0 : 60]);
  const [domain, setDomain] = useState("");
  const [scan, setScan] = useState({ state: "idle" });
  const [filter, setFilter] = useState("All");
  const [callback, setCallback] = useState(null); // {plan} | {topic} | {}
  const [brief, setBrief] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatAuto, setChatAuto] = useState(false);
  const [exitOpen, setExitOpen] = useState(false);
  const [scanAlert, setScanAlert] = useState(null);
  const [cookie, setCookie] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const leadDone = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsMobile(mq.matches);
    sync(); mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  /* Mobile ASCII spotlight: performative-ui only listens to mousemove,
     so on touch devices feed it an idle orbiting spotlight, follow real
     touches, and pause when the hero is off-screen or the tab is hidden. */
  useEffect(() => {
    if (!isMobile || reduced) return;
    const hero = document.querySelector(".hero");
    if (!hero) return;
    let visible = true, lastTouch = 0, raf = 0, last = 0;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 });
    io.observe(hero);
    const onTouch = (e) => {
      const t = e.touches?.[0]; if (!t) return;
      lastTouch = Date.now();
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: t.clientX, clientY: t.clientY }));
    };
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    const loop = (now) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden || now - last < 50) return;
      if (Date.now() - lastTouch < 2600) return; // real touch wins
      last = now;
      const r = hero.getBoundingClientRect();
      const t = now / 1000;
      const x = r.left + r.width * (0.5 + 0.34 * Math.sin(t * 0.55));
      const y = r.top + Math.min(r.height, window.innerHeight) * (0.34 + 0.2 * Math.sin(t * 0.83 + 1.2));
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: x, clientY: y }));
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("touchstart", onTouch); window.removeEventListener("touchmove", onTouch); };
  }, [isMobile, reduced]);

  /* Mobile menu (Space layout): Esc closes, page scroll locks while open. */
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e) => { if (e.key === "Escape") setMenuOpen(false); };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = prev; };
  }, [menuOpen]);

  useEffect(() => {
    try { if (localStorage.getItem("vigila-cookie")) setCookie(false); } catch {}
    if (window.innerWidth >= 768) { const t = setTimeout(() => { setChatOpen(true); setChatAuto(true); }, 900);
      const onScroll = () => { if (window.scrollY > 520) { setChatOpen(false); setChatAuto(false); window.removeEventListener("scroll", onScroll); } };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => { clearTimeout(t); window.removeEventListener("scroll", onScroll); }; }
  }, []);
  useEffect(() => {
    const armed = Date.now() + 6000;
    const onLeave = (e) => {
      if (e.clientY > 8 || Date.now() < armed || leadDone.current) return;
      try { if (sessionStorage.getItem("vigila-exit")) return; sessionStorage.setItem("vigila-exit", "1"); } catch {}
      setExitOpen(true);
    };
    document.addEventListener("mouseleave", onLeave);
    return () => document.removeEventListener("mouseleave", onLeave);
  }, []);

  async function runScan(e) {
    e?.preventDefault();
    if (!domain.trim()) { setScan({ state: "error", error: "Enter your website domain first." }); return; }
    setScan({ state: "loading" }); setFilter("All");
    const scanStartedAt = Date.now();
    setTimeout(() => document.querySelector(".hero-panel")?.scrollIntoView({ behavior: "smooth", block: "center" }), 60);
    try {
      const r = await fetch("/api/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url: domain }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Scan failed. Check the domain and try again.");
      const waitMs = Math.max(0, 30000 - (Date.now() - scanStartedAt));
      if (waitMs > 0) await new Promise(r => setTimeout(r, waitMs));
      setScan({ state: "done", result: d }); setScanAlert(d);
    } catch (err) { setScan({ state: "error", error: err.message }); }
  }
  function downloadReport() {
    const r = scan.result; if (!r) return;
    const sev = Object.entries(r.severityCounts || {}).filter(([, n]) => n > 0).map(([k, n]) => `${k}: ${n}`).join(" · ");
    const cats = Object.entries(r.categoryCounts || {}).map(([k, n]) => `${k}: ${n}`).join(" · ");
    const txt = [`VIGILA free scan preview — ${r.domain}`, `Score ${r.score}/100 · grade ${r.grade} · ${r.problems} problems · ${r.passing}/${r.checkCount} checks passing`, `Scanned ${r.scannedAt}`, r.method, "", `By severity: ${sev || "none"}`, `By category: ${cats || "none"}`, "",
      ...(r.examples || []).map(f => `[EXAMPLE · ${f.severity.toUpperCase()}] ${f.title} · ${f.category} · ${f.gdpr}`),
      r.lockedCount > 0 ? `\n${r.lockedCount} more finding(s) locked — full evidence and fixes are unlocked on a free specialist call.` : ""].join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([txt], { type: "text/plain" }));
    a.download = `vigila-scan-preview-${r.domain}.txt`; a.click(); URL.revokeObjectURL(a.href);
  }
  const res = scan.result;
  const sevEntries = res ? Object.entries(res.severityCounts || {}).filter(([, n]) => n > 0) : [];
  const catEntries = res ? Object.entries(res.categoryCounts || {}).sort((a, b) => b[1] - a[1]) : [];

  return (<>
    <motion.div className="progress" style={{ scaleX: progress }} />
    <header className="nav"><div className="wrap navin">
      <a className="logo" href="#top" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="34" height="30" /><span className="glitch" data-text="VIGILA">VIGILA</span></a>
      <nav className="links">
        <a href="#ai-sites">Problem</a><a href="#fixes">Process</a><a href="#malware">Attacks</a><a href="#gdpr">Fines</a>
        <a href="/services">Services</a><a href="/about">About</a><a href="#docs">Docs</a><a href="#pricing">Pricing</a><a href="#faq">FAQ</a><a href="/blog">Blog</a><a href="/contact">Contact</a>
      </nav>
      <div className="nav-cta">
        <button className="btn ghost small nav-callback" onClick={() => setCallback({})} aria-label="Free callback"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg><span className="nav-callback-txt">Free callback</span></button>
        <a className="btn small nav-scan" href="#scanner">Free scan</a>
        <button className="nav-menu-btn" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-expanded={menuOpen} aria-controls="mobile-menu" onClick={() => setMenuOpen(v => !v)}><span /><span /><span /></button>
      </div>
    </div>
    {menuOpen && <>
      <button className="mobile-menu-overlay" type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)} />
      <nav className="mobile-menu" id="mobile-menu" aria-label="Mobile">
        <p className="mm-label">How VIGILA works</p>
        <div className="mm-steps">
          {[["01","Scan","Free 30s scan","#scanner"],["02","Prioritize","Ranked by risk","#ai-sites"],["03","Explain","Fines, plain English","#gdpr"],["04","Fix","Senior fixes","#fixes"],["05","Verify","Re-scan proof","#results"]].map(([n,t,d,h]) => (
            <a key={n} className="mm-step" href={h} onClick={() => setMenuOpen(false)}>
              <span className="mm-num">{n}</span>
              <span className="mm-step-txt"><strong>{t}</strong><small>{d}</small></span>
              <span className="mm-arrow" aria-hidden="true">→</span>
            </a>
          ))}
        </div>
        <p className="mm-label">Sections</p>
        <div className="mm-sections">
          {[["#ai-sites","Problem"],["#malware","Attacks"],["#team","Team"],["#trust","Trust"],["#pricing","Pricing"],["#faq","FAQ"],["/blog","Blog"],["#contact","Contact"]].map(([h,t]) => <a key={h} href={h} onClick={() => setMenuOpen(false)}>{t}</a>)}
        </div>
        <div className="mm-cta">
          <a className="btn mm-scan" href="#scanner" onClick={() => setMenuOpen(false)}>Free scan</a>
          <button className="btn ghost mm-callback" type="button" onClick={() => { setMenuOpen(false); setCallback({}); }}>Free callback</button>
        </div>
      </nav>
    </>}
    </header>

    {/* HERO + SCANNER — centered clone of Muse preview */}
    <div className="hero" id="top">
      <motion.div className="hero-bg" style={{ y: heroY }} aria-hidden="true">
        <AsciiHero variant="bare" colorful palette={["#3a3a3a","#666666","#a1a1a1","#ff6b00","#ff9e45","#ededed"]} baseOpacity={isMobile ? 0.36 : 0.17} spotlightOpacity={isMobile ? 0.95 : 0.88} spotlightRadius={isMobile ? 15 : 10} fontSize={isMobile ? 12 : 11} frameMs={33} style={{ position: "absolute", inset: 0 }} />
      </motion.div>
      <div className="hero-shade" aria-hidden="true" />
      <div className="hero-in" id="scanner">
        <div className="hero-text">
          <p className="hero-eyebrow"><span className="hero-eyebrow-dot" aria-hidden="true" />CYBERSECURITY FOR AI-BUILT WEBSITES</p>
          <h1 className="hero-h1" aria-label="See every flaw before an attacker — or a regulator — does.">
            {"See every ".split("").map((c, i) => <motion.span key={"a" + i} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.06 + i * 0.014 }}>{c === " " ? "\u00A0" : c}</motion.span>)}
            <span className="hl glitch-flaw" data-text="flaw" aria-hidden="true">{"flaw".split("").map((c, i) => <motion.span key={"f" + i} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.06 + (10 + i) * 0.014 }}>{c}</motion.span>)}</span>
            {" before an attacker — or a regulator — does.".split("").map((c, i) => <motion.span key={"b" + i} aria-hidden="true" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.06 + (14 + i) * 0.014 }}>{c}</motion.span>)}
          </h1>
          <motion.p className="hero-lead" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.52, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>Free scan. Real score. Senior fixes from €490/month.</motion.p>
          <motion.div className="hero-formwrap" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.62, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}>
            <p className="hero-prompt"><b>$</b> vigila scan <span className="grey">{"// your website domain"}</span> <span className="caret" /></p>
            <form className="scanbox" onSubmit={runScan}>
              <input value={domain} onChange={e => setDomain(e.target.value)} placeholder="yourcompany.com" aria-label="Your website domain" inputMode="url" />
              <button className="btn hero-scan-btn" type="submit" disabled={scan.state === "loading"}><span className="hero-btn-dot" aria-hidden="true" />{scan.state === "loading" ? "Scanning…" : "Check my site free"}<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
            </form>
            <div className="hero-secondary">
              <button className="btn ghost hero-sec-btn" type="button" onClick={() => setCallback({})}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.13.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.45c.9.34 1.84.57 2.8.7A2 2 0 0 1 22 16.9z"/></svg>Free callback</button>
              <button className="btn ghost hero-sec-btn" type="button" onClick={() => setBrief(true)}><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6M9 13h6M9 17h6"/></svg>Threat brief</button>
            </div>
            <p className="hero-trust"><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>Passive. Nothing installed.</p>
          </motion.div>
          
        </div>

        <div className="term hero-panel">
          <div className="term-head hero-panel-head"><span className="dot dot-grey" /><span className="dot dot-grey" /><span className="dot dot-white" />
            <span>vigila — security score</span>
            <span style={{ marginLeft: "auto" }} className={scan.state === "done" ? "warn" : "grey"}>
              {scan.state === "loading" ? "● SCANNING" : scan.state === "done" ? `● ${res.problems} OPEN` : "● WAITING FOR DOMAIN"}</span>
          </div>
          <div className="term-body hero-panel-body">
            {scan.state === "idle" && (<>
              <div className="hero-score">—<span className="hero-score-max">/100</span></div>
              <div className="hero-bar" aria-hidden="true"><i style={{ width: "0%" }} /></div>
              <ul className="hero-checks">
                {["HTTPS & encryption", "Security headers (CSP, HSTS…)", "Cookies & sessions", "Trackers before consent", "Forms & password fields", "Privacy policy & legal pages"].map(c => <li key={c}><span aria-hidden="true">✓</span>{c}</li>)}
              </ul>
              <p className="hero-panel-foot">YOUR SCORE APPEARS HERE</p></>)}
            {scan.state === "loading" && <ScanLive domain={domain.trim()} />}
            {scan.state === "error" && <p className="err" role="alert">[FAIL] {scan.error}</p>}
            {scan.state === "done" && (<>
              <div style={{ display: "flex", gap: 28, alignItems: "center", flexWrap: "wrap" }}>
                <div className="score-big">{res.score}<span className="grey" style={{ fontSize: 28 }}>/100</span></div>
                <div>
                  <div style={{ fontSize: 20 }}>Grade {res.grade} · {res.domain}</div>
                  <div className="dim">{res.problems} problems · {res.https ? "HTTPS" : "NO HTTPS"} · passive check</div>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn small" onClick={() => setCallback({ topic: `Unlock my scan findings — ${res.domain} (${res.score}/100, ${res.problems} problems)` })}>Unlock on call</button>
                  <button className="btn ghost small" onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}>Activate cover</button><button className="btn ghost small" onClick={downloadReport}>Preview</button>
                </div>
              </div>
              <div className="bar" style={{ margin: "18px 0" }}><i className={res.score >= 75 ? "good" : res.score >= 55 ? "mid" : ""} style={{ width: res.score + "%" }} /></div>
              {res.problems > 0 ? (<>
                <div className="teaser-counts" aria-label="Problems by severity and category">
                  {sevEntries.map(([k, n]) => <span key={k} className="teaser-chip"><b>{n}</b> {k}</span>)}
                  {catEntries.map(([k, n]) => <span key={k} className="teaser-chip dim-chip"><b>{n}</b> {k}</span>)}
                </div>
                <p className="teaser-label">UNLOCKED EXAMPLE{res.examples.length === 1 ? "" : "S"} — {res.examples.length} OF {res.problems}</p>
                {res.examples.map(f => (
                  <div className="finding teaser-example" key={f.title}>
                    <span className="fail">[{f.severity.toUpperCase()}]</span><span style={{ flex: 1 }}>{f.title}</span>
                    <span className="grey">{f.category} · {f.gdpr}</span>
                  </div>))}
                {res.lockedCount > 0 && (<div className="teaser-locked" aria-label={`${res.lockedCount} more findings locked`}>
                  {Array.from({ length: Math.min(res.lockedCount, 6) }).map((_, i) => (
                    <div className="teaser-locked-row" key={i} aria-hidden="true"><span className="teaser-blur" /><span className="teaser-blur short" /></div>))}
                  <div className="teaser-locked-cta">
                    <p><b>{res.lockedCount} more problem{res.lockedCount === 1 ? "" : "s"} locked.</b> Unlocked on your call.</p>
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                      <button className="btn small" onClick={() => setCallback({ topic: `Unlock my scan findings — ${res.domain} (${res.score}/100, ${res.problems} problems)` })}>Book free call</button>
                      <button className="btn ghost small" onClick={() => document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" })}>Activate</button>
                    </div>
                  </div>
                </div>)}
              </>) : <p className="ok">All {res.checkCount} checks pass.</p>}
              <p className="grey">{res.method}</p>
            </>)}
          </div>
        </div>
      </div>
      <div className="cr-stats" aria-label="VIGILA at a glance">
        {[["33","passive checks"],["30s","real scan"],["€20M / 4%","max GDPR fine"],["€490","cover from / month"]].map(([n,t])=><div key={t}><strong>{n}</strong><span>{t}</span></div>)}
      </div>
      <div className="cr-logos" aria-label="Code platforms checked">
        <span>CODE HOSTED ANYWHERE · CHECKED HERE · NOT CLIENTS</span>
        {[["GitHub"],["GitLab"]].map(([n])=><a key={n} href="#scanner" className="cr-logo"><svg viewBox="0 0 24 24" width="30" height="30" fill="currentColor" aria-hidden="true"><path d={STACK_ICONS[n]} /></svg>{n}</a>)}
      </div>
    </div>

    <MalwareSection onCallback={() => setCallback({})} />

    <GdprSection />

    {/* PROBLEM */}
    <section id="ai-sites" className="cr-feature"><div className="wrap">
      <p className="cr-num">01 · VIGILA SCAN</p><motion.div {...fade}><h2>Six flaws removed.</h2></motion.div><motion.div {...fade} className="editorial"><Image src="/editorial/section-attacks.webp" alt="AI hacker agents attacking a shielded server fortress" width={1200} height={525} sizes="(max-width:900px) 100vw, 1080px" loading="lazy"/></motion.div>
      <div className="grid g3" style={{ marginTop: 36 }}>
        {AI_PROBLEMS.map(([t, p, fix, tag], i) => (
          <motion.article className="card" key={t} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}>
            <span className="tag orange">{tag}</span><h3>{t}</h3><p>{p}</p>
            <p style={{ marginTop: 12, color: "var(--text)" }}><span className="warn">→</span> {fix}</p>
          </motion.article>))}
      </div>
    </div></section>

    {/* HOW */}
    <section id="fixes" className="cr-feature cr-alt"><div className="wrap">
      <p className="cr-num">02 · VIGILA FIX</p><motion.div {...fade}><h2>Scan. Fix. Monitor.</h2></motion.div>
      <div className="timeline" style={{ marginTop: 40, maxWidth: 760 }}>
        {STEPS.map(([n, t, p, kept]) => (
          <motion.div className="tstep" key={n} {...fade}>
            <p className="eyebrow"><b>[{n}]</b> {t.toUpperCase()}</p>
            <h3 style={{ fontSize: 22 }}>{t}</h3><p>{p}</p><p className="kept">{kept}</p>
          </motion.div>))}
      </div>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        <button className="btn" onClick={() => setCallback({ topic: "Full audit & fix" })}>Book audit</button>
        <a className="btn ghost" href="#scanner">Free scan</a>
      </div>
    </div></section>

    {/* CODE */}
    <section id="agent" className="glyph-section cr-feature"><GlyphBackground /><div className="wrap">
      <p className="cr-num">[04] // VIGILA AGENT</p><motion.div {...fade}><h2>Install the agent. Intercept every flaw.</h2></motion.div>
      <p className="dim" style={{ maxWidth: 720 }}>The VIGILA Agent is not a downloadable file. It is installed for a domain you own or may audit, after authorization checks — then it runs the GDPR-specialist analysis, finds the vulnerabilities across your domain and intercepts every flaw into one prioritized queue of corrections. Preview it live in the terminal, then enroll your domain.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "16px 0 24px" }}>
        <button className="btn" onClick={() => setCallback({ topic: "Install VIGILA Agent" })}>Install VIGILA Agent</button>
        <CopyBtn text="vigila install yoursite.com" />
      </div>
      <div className="grid g3" style={{ margin: "28px 0" }}>
        <article className="card"><h3>GDPR specialist analysis</h3><p>Privacy policy read in full (Art. 13), consent quality, trackers before consent, transfers abroad, cookie inventory.</p></article>
        <article className="card"><h3>Domain vulnerabilities</h3><p>Headers, encryption, cookies, forms, exposed secrets, third parties and DNS/email anti-spoofing across the domain.</p></article>
        <article className="card"><h3>Every flaw, queued to correct</h3><p>Each flaw intercepted lands in one prioritized fix queue: evidence, GDPR article and the exact correction.</p></article>
      </div>
      <p className="mono" style={{ fontSize: 11.5, letterSpacing: ".14em", color: "#a1a1a1" }}>NO PUBLIC DOWNLOAD · AUTHORIZATION VERIFIED FIRST · 45 PASSIVE CHECKS · PASSIVE ONLY, DOMAINS YOU OWN OR MAY AUDIT</p>
      <CodeBlock />
      
    </div></section>

    {/* DOCS EDITORIALE — clone Space v37 */}
    <DocsEditorial />

    {/* SURFACES */}
    <section><div className="wrap">
      <motion.div {...fade}><h2>Every surface covered.</h2></motion.div>
      <div className="grid g4" style={{ marginTop: 32 }}>
        <article className="card"><span className="tag">WEB</span><h3>Web scan</h3><p>Real score, free.</p><p style={{ marginTop: 14 }}><a href="#scanner">Scan →</a></p></article>
        <article className="card"><span className="tag">TERMINAL</span><h3>Agent workflow</h3><AsciiBanner size="sm" opacity={0.9} /><p className="mono" style={{ fontSize: 11.5, marginTop: 10 }}><PromptText text="$ vigila install yoursite.com" /></p><p style={{ marginTop: 14 }}><CopyBtn text="vigila install yoursite.com" /></p></article>
        <article className="card"><span className="tag">MOBILE</span><h3>Mobile</h3><p>Chat or callback.</p><p style={{ marginTop: 14 }}><button className="btn ghost small" onClick={() => setCallback({})}>Book callback</button></p></article>
        <article className="card"><span className="tag">REPORT</span><h3>Report</h3><p className="mono" style={{ fontSize: 13 }}>{'{ "score": 52, "grade": "D" }'}</p><p style={{ marginTop: 14 }}><CopyBtn text={'{ "score": 52, "grade": "D", "problems": 8 }'} /></p></article>
      </div>
      <div className="grid g3" style={{ marginTop: 16 }}>
        {[["Any stack", "Any builder. Same checks."], ["Any device", "Phone or desktop."],
          ["Multi-site", "Up to 10 sites."], ["Continuous monitoring", "Weekly re-scans."],
          ["Human approval", "Written approval first."], ["Rollback-ready", "Logged. Reversible."]]
          .map(([t, p]) => <article className="card" key={t}><h3>{t}</h3><p>{p}</p></article>)}
      </div>
    </div></section>

    {/* COVERAGE */}
    <section><div className="wrap">
      <div className="grid g2" style={{ alignItems: "center", gap: 48 }}>
        <motion.div {...fade}>
          <svg viewBox="0 0 460 340" role="img" aria-label="Example scan map: Internet to your site to forms, trackers, cookies and your data" style={{ width: "100%", border: "1px solid var(--border)", borderRadius: 12, background: "var(--surface)" }}>
            <defs><marker id="arr" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto"><path d="M0,0 L7,3 L0,6" fill="none" stroke="#666" /></marker></defs>
            {[["Internet", 60, 170], ["yoursite.com", 180, 170], ["Forms", 320, 60], ["Trackers", 320, 140], ["Cookies", 320, 220], ["Your data", 320, 300]].map(([t, x, y]) => (
              <g key={t}><rect x={x - 52} y={y - 20} width="104" height="40" rx="6" fill="#0a0a0a" stroke={t === "Trackers" ? "#ff6b00" : "rgba(255,255,255,.18)"} />
              <text x={x} y={y + 4} textAnchor="middle" fill="#ededed" fontSize="12" fontFamily="monospace">{t}</text></g>))}
            <line x1="112" y1="170" x2="126" y2="170" stroke="#666" markerEnd="url(#arr)" />
            {[[60],[140],[220],[300]].map(([y]) => <line key={y} x1="232" y1="170" x2="266" y2={y} stroke={y === 140 ? "#ff6b00" : "#444"} strokeDasharray="4 4" markerEnd="url(#arr)" />)}
            <text x="20" y="326" fill="#ff9e45" fontSize="11" fontFamily="monospace">[8 findings] [3 critical] EXAMPLE SCAN MAP</text>
          </svg>
        </motion.div>
        <motion.div {...fade}>
          <h2>Full coverage.</h2>
          <div className="chips" style={{ margin: "22px 0" }}>
            {["Security headers", "Cookies", "Trackers & consent", "Forms", "Privacy & legal", "Attack paths", "Monitoring", "GDPR 2027"].map(c =>
              <a key={c} className="chip" style={{ textDecoration: "none" }} href={c === "Monitoring" ? "#pricing" : c === "GDPR 2027" ? "#faq" : "#scanner"}>{c}</a>)}
          </div>
          <button className="btn" onClick={() => setCallback({})}>Book callback →</button>
        </motion.div>
      </div>
    </div></section>

    <AttackMap onCallback={() => setCallback({})} />

    {/* MARQUEE */}
    <section style={{ padding: "56px 0" }}><div className="wrap">
      <div style={{ display: "flex", gap: 48, alignItems: "center", flexWrap: "wrap" }}>
        <div style={{ maxWidth: 300 }}>
          <p style={{ color: "var(--dim)", fontSize: 17, margin: 0 }}>Built anywhere. <b style={{ color: "#fff" }}>Checked here.</b></p>
          <p className="strip">Not clients.</p>
        </div>
        <LogoMarquee
          speed={30}
          logos={STACKS.map(([n]) => STACK_ICONS[n]
            ? { kind: "icon", path: STACK_ICONS[n], alt: n }
            : { kind: "node", node: n === "Custom code" ? "</>" : "♥", alt: n })}
        />
      </div>
    </div></section>

    {/* ASCII SCANNER — main ASCII field, mid-landing */}
    <section id="ascii-scanner" style={{ padding: 0 }}>
      <div className="ascii-panel">
        <div className="ascii-bg circuit-bg" aria-hidden="true">
          <GridRise className="jih grid-rise" cellSize={0.094} gap={0.11} rounding={0} lift={0.18} liftRadius={1.2} amplitude={0.055} speed={0} drift={0.11} ease={0.16} pressDepth={0.075} accentStrength={1} shadow={1.9500000000000002} relief={0.65} zoom={6} orbit={31} distance={2.42} altitude={1.6600000000000001} dpr={1.05} maxFps={92} accent={"#3a1a00"} peakColor={"#ff6b00"} background={"#000000"} color={"#000000"} />
          <CircuitFlash className="circuit-flash circuit-mid" followPointer colors={["#ff8400", "#eb7700"]} scale={1.85} drift={2.45} brightness={0.9} twinkle={2.4} signals={3.25} traceLength={21} labels={11} target={[0.62, 0.65]} focus={2.65} glow={2.65} grain={0.75} speed={2.55} seed={8} />
        </div>
        <div className="wrap ascii-in">
          <motion.div {...fade}>
            <h2>Attacker view.</h2><p className="lead">33 checks. One score.</p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 28 }}>
              <a className="btn" href="#scanner">Check my site free</a>
              <button className="btn ghost" onClick={() => setCallback({})}>Free callback</button>
            </div>
            
          </motion.div>
        </div>
      </div>
    </section>

    {/* TEAM */}
    <section id="team"><div className="wrap">
      <motion.div {...fade}><h2>Team.</h2></motion.div>
      <motion.div {...fade} className="visual"><Image src="/editorial/section-team.webp" alt="Senior security team reviewing a European threat map in a dark operations room" width={1200} height={525} sizes="(max-width:900px) 100vw, 1080px" loading="lazy" /></motion.div>
      <div className="grid g3" style={{ marginTop: 28 }}>
        {TEAM.map(([t, senior, p, saves], i) => (
          <motion.article className="card" key={t} {...fade} transition={{ ...fade.transition, delay: i * 0.05 }}>
            <h3>{t}</h3><p style={{ color: "var(--text)" }}>{senior}</p><p style={{ marginTop: 8 }}>{p}</p>
            <p className="mono" style={{ marginTop: 14, fontSize: 12, color: "var(--warn)" }}>{saves}</p>
          </motion.article>))}
      </div>
      <div className="card" style={{ marginTop: 16, display: "flex", gap: 20, alignItems: "center", flexWrap: "wrap" }}>
        <p style={{ flex: 1, minWidth: 260 }}>Fines reach <b style={{ color: "#fff" }}>€20M / 4%</b>.</p>
        <a className="btn" href="#pricing">See plans</a>
        <button className="btn ghost" onClick={() => setCallback({})}>Free callback</button>
      </div>
    </div></section>

    {/* TRUST + ENTERPRISE */}
    <section id="trust" className="cr-feature cr-alt"><div className="wrap"><p className="cr-num">04 · VIGILA TRUST</p>
      <div className="grid g2" style={{ gap: 56, alignItems: "start" }}>
        <motion.div {...fade}>
          <h2>CISO-ready.</h2><p className="lead">Read-only. Approval first.</p><div className="editorial" style={{marginBottom:24}}><Image src="/editorial/section-trust.webp" alt="Bitcoin sealed in an orange quantum vault" width={1200} height={525} sizes="(max-width:900px) 100vw, 520px" loading="lazy"/></div>
          <button className="btn ghost" onClick={() => setCallback({ topic: "Trust documents" })}>Request documents</button>
        </motion.div>
        <motion.div className="card" {...fade} style={{ padding: 28 }}>
          <div className="chips" style={{ marginBottom: 18 }}>
            {["SOC 2 · READINESS", "GDPR · READINESS", "HIPAA · READINESS"].map(b => <span className="chip" key={b}>{b}</span>)}
          </div>
          {["Read-only scan", "Isolated engagement", "No training on your data", "Approval before changes", "Re-scan proof", "Board-ready report"]
            .map(x => <p key={x} style={{ padding: "9px 0", borderBottom: "1px solid var(--border)", margin: 0 }}><span className="ok">✓</span> {x}</p>)}
          <p className="small" style={{ marginTop: 14 }}>Readiness only. No certification claim.</p>
        </motion.div>
      </div>
      <div className="compliance-grid">
        <article className="compliance-card">
          <svg className="compliance-icon" viewBox="0 0 64 64" role="img" aria-label="GDPR shield"><path d="M32 4 54 12v18c0 14-9.5 24-22 30C19.5 54 10 44 10 30V12Z" fill="none" stroke="#ff6b00" strokeWidth="2.5"/><circle cx="32" cy="29" r="11" fill="none" stroke="#ededed" strokeWidth="2"/><path d="m26.5 29 4 4 7.5-8" fill="none" stroke="#ff6b00" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/><g fill="#ededed"><circle cx="32" cy="14" r="1.6"/><circle cx="43" cy="19" r="1.6"/><circle cx="21" cy="19" r="1.6"/><circle cx="45" cy="32" r="1.6"/><circle cx="19" cy="32" r="1.6"/></g></svg>
          <h3>GDPR readiness</h3>
          <p>Find consent, tracker and legal-page gaps before they become fines. Evidence mapped to the regulation, fixes verified by re-scan.</p>
        </article>
        <article className="compliance-card">
          <svg className="compliance-icon" viewBox="0 0 64 64" role="img" aria-label="ISO 27001 readiness document"><rect x="14" y="6" width="36" height="52" rx="4" fill="none" stroke="#ededed" strokeWidth="2.5"/><path d="M22 20h20M22 28h20M22 36h11" stroke="#a1a1a1" strokeWidth="2.5" strokeLinecap="round"/><rect x="36" y="38" width="18" height="14" rx="3" fill="#0d0d0d" stroke="#ff6b00" strokeWidth="2.5"/><path d="M41 38v-4a4 4 0 0 1 8 0v4" fill="none" stroke="#ff6b00" strokeWidth="2.5"/><circle cx="45" cy="45" r="2" fill="#ff6b00"/></svg>
          <h3>ISO 27001 readiness</h3>
          <p>Controls, evidence and gaps organised for your audit path. Readiness support only — no certification claim.</p>
        </article>
      </div>
      <div className="grid g3" style={{ marginTop: 56 }}>
        {[["Security Review", "Documents on request."],
          ["Deployment & Fixes", "Your stack. Rollback ready."],
          ["Pricing & Contracts", "Fixed scope. Excl. VAT."]]
          .map(([t, p]) => <article key={t}><p className="eyebrow" style={{ marginBottom: 10 }}>◆</p><h3>{t}</h3><p className="dim">{p}</p></article>)}
      </div>
    </div></section>

    {/* AUDIENCE */}
    <section><div className="wrap">
      <motion.div {...fade}><h2>For every team.</h2></motion.div>
      <div className="grid g3" style={{ marginTop: 32 }}>
        {[["For founders", "Launch safely.", ["Free scan first", "Done-for-you fixes", "Cover from €490/month"], "Free scan", "#scanner"],
          ["For developers", "Fixes, not arguments.", ["Ranked exact fixes", "JSON reports", "Re-scan proof"], "See the terminal", "#malware"],
          ["For CISOs & security leaders", "Board-ready evidence.", ["Article per flaw", "Honest readiness", "Senior review"], "Callback", null]]
          .map(([t, sub, feats, cta, href]) => (
            <article className="card" key={t}><span className="tag">{t.toUpperCase()}</span><h3>{sub}</h3>
              <ul className="tick">{feats.map(f => <li key={f}>{f}</li>)}</ul>
              {href ? <a className="btn ghost small" href={href}>{cta}</a>
                    : <button className="btn ghost small" onClick={() => setCallback({})}>{cta}</button>}
            </article>))}
      </div>
    </div></section>

    <RiskSection />

    {/* PRICING */}
    <section id="pricing" className="cr-pricing"><div className="wrap"><p className="cr-num">05 · PRICING</p>
      <motion.div {...fade}><h2>Senior cover.</h2></motion.div>
      <div className="grid g4" style={{ marginTop: 32 }}>
        {PLANS.map(p => (
          <motion.article className={"card" + (p.most ? " plan-most" : "")} key={p.name} {...fade}>
            <span className={"tag" + (p.most ? " orange" : "")}>{p.tag}</span>
            <h3>{p.name}</h3>
            <div className="price">{p.price} <span>{p.per}</span></div>
            <ul className="tick">{p.feats.map(f => <li key={f}>{f}</li>)}</ul>
            <button className={p.most ? "btn" : "btn ghost"} onClick={() => setCallback({ plan: p.name })}>Book {p.name}</button>
          </motion.article>))}
      </div>
      <p className="strip">Scope on call · Excl. VAT</p>
    </div></section>

    {/* MONTHLY CLOSING */}
    <section style={{ textAlign: "center" }}><div className="wrap">
      <motion.div {...fade}>
        <h2 className="mono" style={{ fontSize: "clamp(32px,5vw,48px)", fontWeight: 400, letterSpacing: "-.05em" }}>Monthly cover?</h2>
        <p className="lead" style={{ margin: "0 auto 28px", maxWidth: 440 }}>Guard · €990/month.</p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
          <a className="btn mono" href="#pricing" style={{ textTransform: "uppercase" }}>See Guard</a>
          <button className="btn ghost mono" style={{ textTransform: "uppercase" }} onClick={() => setCallback({ plan: "Guard" })}>Book callback</button>
        </div>
      </motion.div>
    </div></section>

    <section id="blog" className="glyph-section"><GlyphBackground /><div className="wrap"><h2>Threat blog.</h2><p className="lead">Real news. Verified sources.</p><div className="grid g3" style={{marginTop:32}}>{BLOG_POSTS.slice(0,3).map(p=><article className="card blog-card" key={p.slug}><a href={`/blog/${p.slug}`}><Image className="blog-img" src={p.image} alt={p.alt} width={1000} height={562} sizes="(max-width:900px) 100vw, 340px" loading="lazy"/></a><div className="blog-body"><span className="tag orange">{p.category}</span><p className="grey mono">{p.date} · {p.source}</p><h3><a href={`/blog/${p.slug}`}>{p.title}</a></h3><p>{p.excerpt}</p></div></article>)}</div><p style={{marginTop:24}}><a className="btn ghost" href="/blog">All news →</a></p></div></section>
    {/* FAQ */}
    <section id="faq"><div className="wrap"><div className="faq">
      <div className="faq-left">
        <h2>Questions.</h2>
        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 20 }}>
          <a className="btn" href="#scanner">Free scan</a><a href="#pricing">Pricing →</a>
        </div>
      </div>
      <Accordion numbered items={FAQS} />
    </div></div></section>

    {/* CONTACT HERO + FORM */}
    <section style={{ borderBottom: 0, paddingBottom: 0 }}><div className="wrap">
      <div className="contact-hero"><Image src="/shield.webp" alt="" aria-hidden="true" fill sizes="(max-width:900px) 100vw, 1080px" loading="lazy" className="contact-img" />
        <h2>Scan your site.</h2><p className="lead">Free. Specialist-led.</p>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", marginTop: 26 }}>
          <a className="pill" href="#scanner"><span style={{ width: 8, height: 8, borderRadius: "50%", background: "var(--accent)", display: "inline-block" }} /> Free scan</a>
          <button className="pill" onClick={() => setCallback({})}>Book free callback</button>
        </div>
        
      </div>
    </div></section>
    <ContactForm scannedDomain={res?.domain || ""} onCallback={() => setCallback({})} onDone={() => { leadDone.current = true; }} />

    <DeepDive />


    {/* RESULTS — honest outcomes, no invented clients or reviews */}
    <section id="results"><div className="wrap">
      <motion.div {...fade}><h2>Proven outcomes.</h2></motion.div><motion.div {...fade} className="editorial"><Image src="/editorial/section-fines.webp" alt="Breached vault with orange coins escaping" width={1200} height={525} sizes="(max-width:900px) 100vw, 1080px" loading="lazy"/></motion.div>
      <div className="grid g3" style={{ marginTop: 36 }}>
        {[
          ["CONSENT FIXED", "Trackers gated", "Reject really blocks.", "0 before consent"],
          ["HEADERS SHIPPED", "Headers live", "Tuned. Tested.", "Header checks pass"],
          ["COOKIES HARDENED", "Secure · HttpOnly · SameSite", "Sessions protected.", "Cookie check passes"],
          ["LEGAL PAGES REAL", "Legal pages real", "Matches reality.", "Linked. Mapped."],
          ["SECRETS ROTATED", "Keys out of the frontend", "Moved. Rotated.", "Change log yours"],
          ["MONITORING ON", "Regressions caught", "Weekly. Callback on drift.", "Alert history kept"],
        ].map(([tag, t, body, proof], i) => (
          <motion.article className="card" key={t} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}>
            <span className="tag orange">{tag}</span><h3>{t}</h3><p>{body}</p>
            <p className="result-proof">✓ {proof}</p>
          </motion.article>))}
      </div>
      <div className="proof-wall" aria-label="What gets verified">
        <div className="proof-wall-head"><div><h3>Verified, not promised.</h3><p>Every fix closes with evidence. No invented reviews.</p></div><span className="tag orange">PROOF WALL</span></div>
        <div className="proof-cols">
          {[
            [["Trackers stay off until consent. <b>Reject means reject.</b>","Consent","Re-scan proof"],["CSP tuned to your stack, not copy-pasted.","Headers","Check passes"],["Legal pages that match what the site really does.","Legal","Mapped evidence"]],
            [["Session cookies hardened. <b>Secure, HttpOnly, SameSite.</b>","Cookies","Check passes"],["Keys moved out of the frontend and rotated.","Secrets","Change log"],["Source maps closed to the public.","Exposure","Probe clean"]],
            [["DNS records checked: SPF, DMARC, CAA.","DNS","Records verified"],["Forms tested for abuse paths.","Forms","Probe clean"],["Weekly monitoring catches regressions early.","Monitoring","Alert history"]],
            [["Score before. Score after. <b>Same scanner.</b>","Re-scan","Evidence kept"],["Findings ranked by fine and breach risk.","Priority","Ranked list"],["Senior fixes, explained in plain English.","Fixes","Callback review"]],
          ].map((col,ci)=>(
            <div className={"proof-col"+(ci%2?" rev":"")} key={ci} style={{"--d":(38+ci*6)+"s"}}>
              <div className="proof-track">
                {[...col,...col].map(([body,who,proof],i)=>(
                  <article className="proof-card" key={i} aria-hidden={i>=col.length||undefined}>
                    <p dangerouslySetInnerHTML={{__html:body}} />
                    <div className="proof-meta"><span className="proof-badge">✓</span><div><strong>{who}</strong><span>{proof}</span></div></div>
                  </article>))}
              </div>
            </div>))}
        </div>
      </div>
      <RiskCharts />
      <div className="result-rescan">
        <div>
          <p className="eyebrow">EXAMPLE</p>
          <h3 style={{ fontSize: 22, marginTop: 10 }}>52/100 → re-scan proof.</h3>
          <p className="dim" style={{ maxWidth: 560 }}>Before. After. Evidence.</p>
        </div>
        <div className="result-rescan-ctas">
          <a className="btn" href="#scanner">My score</a>
          <button className="btn ghost" onClick={() => setCallback({ topic: "Results and re-scan proof" })}>Proof on call</button>
        </div>
      </div>
    </div></section>

    {/* VULN BANNER + FOOTER */}
    <section style={{ borderBottom: 0 }}><div className="wrap">
      <div className="vuln"><img className="wm" src="/vigila-logo.png" alt="" aria-hidden="true" />
        <div style={{ flex: 1, minWidth: 260, position: "relative" }}>
          <h3 style={{ fontSize: 24 }}>Report vulnerability</h3>
          <p className="dim" style={{ margin: 0 }}>Confidential disclosure.</p>
        </div>
        <button className="pill" style={{ position: "relative" }} onClick={() => setCallback({ topic: "Vulnerability disclosure" })}>Contact team →</button>
      </div>
    </div></section>
    <footer>
      <LiquidAscii className="liquid-ascii footer-liquid" cellSize={8} fillHeight={0.25} cursorForce={110} curl={0.49} flipRatio={0.43} />
      <div className="wrap footer-in">
      <div className="footer-grid">
        <div className="footer-brand">
          <a className="logo logo-footer" href="#top" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="42" height="37" /><span className="glitch" data-text="VIGILA">VIGILA</span></a>
          <p>Cybersecurity and GDPR, in plain English. Free scan first.</p><AsciiLogo opacity={0.9} /><AsciiBanner size="sm" opacity={0.8} />
          <button className="btn ghost small ask-ai" onClick={() => setChatOpen(true)} aria-label="Ask VIGILA AI">✦ Ask AI</button>
          <p className="small">© 2026 VIGILA</p>
        </div>
        <nav className="footer-col" aria-label="Scan"><h4>Scan</h4><a href="#top">Free scan</a><a href="#malware">Attacks</a><a href="#attack-surface">Surface</a><a href="#gdpr">Fines</a></nav>
        <nav className="footer-col" aria-label="Service"><h4>Service</h4><a href="#fixes">Process</a><a href="#team">Team</a><a href="#pricing">Pricing</a><a href="#contact">Callback</a></nav>
        <nav className="footer-col" aria-label="Company"><h4>Company</h4><a href="/about">About</a><a href="/services">Services</a><a href="/careers">Careers</a><a href="/contact">Contact</a><a href="#faq">FAQ</a><button onClick={() => setBrief(true)}>Threat brief</button></nav>
        <nav className="footer-col" aria-label="Legal"><h4>Legal</h4><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/cookies">Cookie</a><a href="/licenses">Licenses</a></nav>
      </div>
      <div className="footer-strip">
        <button onClick={() => setChatOpen(true)}>✦ Ask AI</button>
        <a href="#scanner">Free scan</a>
        <button onClick={() => setCallback({})}>Free callback</button>
        <a href="/blog">Threat news</a>
      </div>
      <p className="small footer-note">Own sites only.</p><div className="cr-wordmark" aria-hidden="true">VIGILA</div>
    </div></footer>

    {callback && <CallbackModal init={callback} close={() => setCallback(null)} onDone={() => { leadDone.current = true; }} />}
    {brief && <BriefModal close={() => setBrief(false)} onDone={() => { leadDone.current = true; }} />}
    {scanAlert && (
      <div className="modal-bg scan-alert-bg" role="alertdialog" aria-modal="true" aria-label="Scan complete" onClick={() => setScanAlert(null)}>
        <div className="modal scan-alert" onClick={e => e.stopPropagation()}>
          <button className="x" aria-label="Close" onClick={() => setScanAlert(null)}>×</button>
          <p className="eyebrow"><b>[SCAN COMPLETE]</b> // {scanAlert.domain}</p>
          <div className="scan-alert-score">{scanAlert.score}<span>/100 · grade {scanAlert.grade}</span></div>
          <h3 style={{ fontSize: 22, marginTop: 8 }}>{scanAlert.problems > 0 ? `${scanAlert.problems} problem${scanAlert.problems === 1 ? "" : "s"} found.` : "No problems found."}</h3>
          <p className="dim">{scanAlert.problems > 0
            ? "These are the same flaws attackers probe and regulators fine. Your preview shows the real counts and up to two examples — a senior specialist unlocks every finding, evidence and fix on a free callback, no obligation, we call you at our expense."
            : "Your homepage passed all 33 checks. Monitoring keeps it that way when trackers and headers drift."}</p>
          {scanAlert.problems > 0 && <div className="teaser-counts">{Object.entries(scanAlert.severityCounts || {}).filter(([, n]) => n > 0).map(([k, n]) => <span key={k} className="teaser-chip"><b>{n}</b> {k}</span>)}{Object.entries(scanAlert.categoryCounts || {}).map(([k, n]) => <span key={k} className="teaser-chip dim-chip"><b>{n}</b> {k}</span>)}</div>}
          {scanAlert.examples?.map(f => (
            <p key={f.title} className="scan-alert-finding"><span className="warn">[{f.severity.toUpperCase()}]</span> {f.title} <span className="grey">· {f.category} · {f.gdpr}</span></p>))}
          {scanAlert.lockedCount > 0 && <p className="scan-alert-finding"><span className="warn">[LOCKED]</span> {scanAlert.lockedCount} more finding{scanAlert.lockedCount === 1 ? "" : "s"} — evidence and fixes unlock on the call.</p>}
          <div className="scan-alert-ctas">
            <button className="btn" onClick={() => { setScanAlert(null); setCallback({ topic: `Scan results review — ${scanAlert.domain} (${scanAlert.score}/100, ${scanAlert.problems} problems)` }); }}>Unlock on call</button>
            <button className="btn ghost" onClick={() => { setScanAlert(null); document.getElementById("pricing")?.scrollIntoView({ behavior: "smooth" }); }}>Activate</button>
            <button className="btn ghost" onClick={downloadReport}>Preview</button>
            <button className="btn ghost" onClick={() => setScanAlert(null)}>Close</button>
          </div>
        </div>
      </div>)}
    {exitOpen && <ExitModal close={() => setExitOpen(false)} onDone={() => { leadDone.current = true; }} />}
    <Chat open={chatOpen} auto={chatAuto} setOpen={(v)=>{setChatOpen(v); if(v) setChatAuto(false);}} onCallback={() => setCallback({})} onDone={() => { leadDone.current = true; }} />
    {cookie && (
      <div className="cookie" role="dialog" aria-label="Cookie choice">
        <p><b style={{ color: "#fff" }}>Cookies.</b> We use technical cookies only. No trackers before your consent.</p>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn small" onClick={() => { try { localStorage.setItem("vigila-cookie", "all"); } catch {} setCookie(false); }}>Accept all</button>
          <button className="btn ghost small" onClick={() => { try { localStorage.setItem("vigila-cookie", "essential"); } catch {} setCookie(false); }}>Essential only</button>
          <a className="btn ghost small" href="/cookies">Details</a>
        </div>
      </div>)}
  </>);
}

/* ---------------- sections ---------------- */
function ContactForm({ scannedDomain, onCallback, onDone }) {
  const [f, setF] = useState({ name: "", email: "", phone: "", site: "", plan: "Guard", message: "", consent: false, marketing: false });
  const [state, setState] = useState({ s: "idle" });
  useEffect(() => { if (scannedDomain) setF(v => ({ ...v, site: v.site || scannedDomain })); }, [scannedDomain]);
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setState({ s: "loading" });
    try { const d = await postLead({ type: "contact", ...f }); setState({ s: "done", ref: d.ref }); onDone?.(); }
    catch (err) { setState({ s: "error", error: err.message }); }
  }
  return (
    <section id="contact"><div className="wrap">
      <div className="grid g2" style={{ gap: 56, alignItems: "start" }}>
        <motion.div {...fade}>
          <h2>Fixed.</h2>
          <ul className="tick">
            <li>Senior specialist reviews your scan personally</li>
            <li>Fixed scope and price confirmed before any work</li>
            <li>Before/after re-scan proof included</li>
            <li>No checkout, no pressure, no fake urgency</li>
          </ul>
          <div className="card">
            <h3>Prefer to talk?</h3><p>We call you. Free.</p>
            <button className="btn ghost small" style={{ marginTop: 14 }} onClick={onCallback}>Free callback</button>
          </div>
        </motion.div>
        {state.s === "done" ? (
          <div className="card" role="status"><h3 className="success">Request received</h3>
            <p>Plan: {f.plan}{f.site ? ` · Website: ${f.site}` : ""}. A senior specialist will reply to {f.email}. Reference {state.ref}.</p></div>
        ) : (
          <form className="leadform" onSubmit={submit}>
            <input required placeholder="Full name *" aria-label="Full name" value={f.name} onChange={e => set("name", e.target.value)} />
            <input required type="email" placeholder="Work email *" aria-label="Work email" value={f.email} onChange={e => set("email", e.target.value)} />
            <input placeholder="Phone (optional) +44…" aria-label="Phone optional" value={f.phone} onChange={e => set("phone", e.target.value)} />
            <input placeholder="Website (yourcompany.com)" aria-label="Website" value={f.site} onChange={e => set("site", e.target.value)} />
            <select aria-label="Service" value={f.plan} onChange={e => set("plan", e.target.value)}>
              <option>Full Audit &amp; Fix — from €2,490</option><option>Shield — €490/month</option>
              <option>Guard — €990/month</option><option>Sentinel — €1,990/month</option><option>Full report only</option>
            </select>
            <textarea rows="4" placeholder="Message — was your site built with AI?" aria-label="Message" value={f.message} onChange={e => set("message", e.target.value)} />
            <label className="chk"><input type="checkbox" required checked={f.consent} onChange={e => set("consent", e.target.checked)} />
              <span>I agree to be contacted about this request. See the <a href="/privacy">Privacy Policy</a>. *</span></label>
            <label className="chk"><input type="checkbox" checked={f.marketing} onChange={e => set("marketing", e.target.checked)} />
              <span>Also send me the weekly threat brief (optional, unsubscribe anytime).</span></label>
            {state.s === "error" && <p className="err" role="alert">{state.error}</p>}
            <button className="btn" disabled={state.s === "loading"}>{state.s === "loading" ? "Sending…" : "Request fixes"}</button>
            <p className="small">Never sold.</p>
          </form>)}
      </div>
    </div></section>
  );
}
function DeepDive() {
  const [turnover, setTurnover] = useState(1000000);
  const [ba, setBa] = useState(50);
  const [cipher, setCipher] = useState({ text: "customer records", out: "", mode: "" });
  const [bench, setBench] = useState("cost");
  const [gate, setGate] = useState([]);
  async function cipherRun(mode) {
    try {
      const enc = new TextEncoder();
      const key = await crypto.subtle.importKey("raw", await crypto.subtle.digest("SHA-256", enc.encode("vigila-demo-key")), "AES-GCM", false, ["encrypt", "decrypt"]);
      if (mode === "encrypt") {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const ct = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(cipher.text));
        const b64 = btoa(String.fromCharCode(...iv, ...new Uint8Array(ct)));
        setCipher(c => ({ ...c, out: b64, mode: "encrypted (AES-256-GCM, in your browser)" }));
      } else {
        const raw = Uint8Array.from(atob(cipher.out || cipher.text), ch => ch.charCodeAt(0));
        const pt = await crypto.subtle.decrypt({ name: "AES-GCM", iv: raw.slice(0, 12) }, key, raw.slice(12));
        setCipher(c => ({ ...c, out: new TextDecoder().decode(pt), mode: "decrypted — original restored" }));
      }
    } catch { setCipher(c => ({ ...c, mode: "Could not decrypt that value with the demo key." })); }
  }
  const items = [
    ["Example findings — found in seconds, closed by specialists", (
      <div><p className="mono dim">EXAMPLE · 52/100</p>
      <table style={{ width: "100%", borderCollapse: "collapse" }}><tbody>
        {[["Content-Security-Policy", "HIGH", "−11"], ["Trackers before consent", "HIGH", "−8"], ["No privacy policy", "HIGH", "−7"], ["Clickjacking protection", "MEDIUM", "−7"], ["Cookie flags", "MEDIUM", "−9"]]
          .map(([t, s, p]) => <tr key={t}><td style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>{t}</td>
            <td className="warn mono" style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>{s}</td>
            <td className="mono" style={{ padding: 10, borderBottom: "1px solid var(--border)" }}>{p}</td></tr>)}
      </tbody></table></div>)],
    ["Exposed or encrypted — drag the line", (
      <div>
        <div className="ba">
          <div className="side" style={{ background: "#0a0a0a" }}><p className="eyebrow">EXPOSED</p><h3>Exposed flaws.</h3><p className="dim">Public to all.</p></div>
          <div className="side" style={{ background: "#000000", clipPath: `inset(0 0 0 ${ba}%)` }}><p className="eyebrow">PROTECTED</p><h3>Protected.</h3><p className="dim">52 → 94.</p></div>
          <input type="range" min="0" max="100" value={ba} onChange={e => setBa(Number(e.target.value))} aria-label="Before after slider" />
        </div>
        <h3 style={{ marginTop: 28 }}>Cipher lab.</h3>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <input className="field" style={{ flex: 1, minWidth: 200 }} value={cipher.text} onChange={e => setCipher(c => ({ ...c, text: e.target.value }))} aria-label="Text to encrypt" />
          <button className="btn ghost small" onClick={() => cipherRun("encrypt")}>Encrypt</button>
          <button className="btn ghost small" onClick={() => cipherRun("decrypt")}>Decrypt</button>
        </div>
        {cipher.out && <p className="mono dim" style={{ wordBreak: "break-all", fontSize: 12 }}>{cipher.out}</p>}
        {cipher.mode && <p className="small">{cipher.mode}</p>}
      </div>)],
    ["Two endings", (
      <div className="grid g2">
        <div className="card"><span className="tag orange">WITHOUT VIGILA</span><h3>212 days exposed</h3><p>Public until noticed.</p></div>
        <div className="card"><span className="tag">WITH VIGILA</span><h3>Closed in days</h3><p>Fixed. Proven. Watched.</p></div>
      </div>)],
    ["Fixed once. Never ships twice.", (
      <div>
        <p className="dim">Re-tested before closing.</p>
        <div className="chips">{["Re-inject XSS", "Re-add tracker", "Drop CSP header"].map(a =>
          <button key={a} className="chip" onClick={() => setGate(g => [`[BLOCKED] ${a} — gate held, fix intact`, ...g].slice(0, 4))}>{a}</button>)}</div>
        <div className="term" style={{ marginTop: 16 }}><div className="term-body">
          {gate.length ? gate.map((g, i) => <div key={i} className="ok">{g}</div>) : <div className="grey">gate armed — awaiting attack demo</div>}
        </div></div>
      </div>)],
    ["By the numbers", (
      <div className="grid g3">
        {[["33", "weighted security checks"], ["<1 min", "from domain to your real score"], ["€20M", "GDPR fine ceiling we help you avoid"]]
          .map(([v, l]) => <div className="card" key={l}><div className="price">{v}</div><p>{l}</p></div>)}
      </div>)],
    ["Break-cost benchmark", (
      <div>
        <div className="chips" style={{ marginBottom: 16 }}>
          <button className={"chip" + (bench === "cost" ? " on" : "")} onClick={() => setBench("cost")}>COST</button>
          <button className={"chip" + (bench === "time" ? " on" : "")} onClick={() => setBench("time")}>TIME</button>
        </div>
        {(bench === "cost"
          ? [["Free scan", "€0", 2], ["Guard / month", "€990", 8], ["Audit & Fix", "from €2,490", 14], ["GDPR lower ceiling", "€10M", 70], ["GDPR upper ceiling", "€20M", 100]]
          : [["Free scan", "seconds", 4], ["Specialist callback", "same week", 18], ["Audit & Fix", "days", 30], ["Breach discovery (typical)", "months", 80], ["Regulator process", "years", 100]])
          .map(([t, v, w]) => (
            <div key={t} style={{ marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}><span>{t}</span><span className="mono dim">{v}</span></div>
              <div className="bar"><i className={w > 50 ? "" : "mid"} style={{ width: w + "%" }} /></div>
            </div>))}
        <p className="small">Statutory maxima.</p>
      </div>)],
    ["GDPR fines & 2027 — calculator", (
      <div>
        <p className="dim">GDPR now. 2027 next.</p>
        <label className="dim">Annual global turnover (€)
          <input className="field" type="number" min="0" value={turnover} onChange={e => setTurnover(Number(e.target.value) || 0)} style={{ marginTop: 8 }} /></label>
        <div className="grid g3" style={{ marginTop: 18 }}>
          <div className="card"><p className="eyebrow">LOWER CEILING</p><div className="price">€{Math.max(10000000, turnover * 0.02).toLocaleString("en-GB")}</div><p>max(€10M, 2% of turnover)</p></div>
          <div className="card"><p className="eyebrow">UPPER CEILING</p><div className="price">€{Math.max(20000000, turnover * 0.04).toLocaleString("en-GB")}</div><p>max(€20M, 4% of turnover)</p></div>
          <div className="card"><p className="eyebrow">GUARD COVER</p><div className="price">€990<span>/month</span></div><p>Monitoring + fixes</p></div>
        </div>
      </div>)],
    ["Continuous monitoring", (
      <div className="grid g2" style={{ alignItems: "center" }}>
        <div className="radar" aria-hidden="true">
          <span className="blip" style={{ left: "62%", top: "30%" }} /><span className="blip" style={{ left: "34%", top: "58%" }} />
          <span className="blip" style={{ left: "72%", top: "70%" }} />
        </div>
        <div className="grid" style={{ gap: 12 }}>
          {[["Weekly re-scan", "Headers, cookies, trackers and legal pages re-checked."], ["Regression alerts", "A dropped header or new tracker raises a callback."],
            ["2027 watch", "AI Act and CRA duties tracked against your site."], ["Senior review", "Plain-English report, every month."]]
            .map(([t, p]) => <div className="card" key={t}><h3>{t}</h3><p>{p}</p></div>)}
        </div>
      </div>)],
  ];
  return (
    <section id="deep-dive" style={{ background: "var(--surface)" }}><div className="wrap">
      <h2>Deep dive.</h2>
      <div style={{ marginTop: 28 }}><Accordion items={items} /></div>
    </div></section>
  );
}
function RiskSection() {
  const ref = useRef(null); const [on, setOn] = useState(false); const [tip, setTip] = useState(null);
  useEffect(() => { const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.25 });
    io.observe(el); return () => io.disconnect(); }, []);
  const pts = [[70, 150], [300, 118], [530, 86], [760, 34]];
  return (
    <section ref={ref}><div className="wrap">
      <div className="grid g2" style={{ gap: 48, alignItems: "start" }}>
        <motion.div {...fade}>
          <h2>Risk breakdown.</h2>
          <p className="dim">Example. Critical first.</p>
          <div style={{ marginTop: 20 }}>
            {RISK.map(([t, v, g], i) => (
              <div className="riskrow" key={t}>
                <span>{t} <span className="grey mono" style={{ fontSize: 11 }}>{g}</span></span>
                <span className="bar"><i className={i === 0 ? "" : "mid"} style={{ width: on ? v * 3 + "%" : 0 }} /></span>
                <span className="mono dim">{v}%</span>
              </div>))}
          </div>
          <a className="btn ghost small" href="#scanner" style={{ marginTop: 18 }}>Free scan</a>
        </motion.div>
        <motion.div {...fade}>
          <h2>Risk forecast.</h2>
          <div className="card">
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <span className="price" style={{ fontSize: 30 }}>52/100</span>
              <span className="tag orange" style={{ margin: 0 }}>TREND EXCEEDS SAFE LIMIT</span>
            </div>
            <p className="small mono">Example projection.</p>
            <svg viewBox="0 0 830 230" style={{ width: "100%" }} role="img" aria-label="Example risk forecast rising from 36 to 72 over four weeks, crossing the safe limit of 60">
              {[40, 90, 140, 190].map(y => <line key={y} x1="50" y1={y} x2="800" y2={y} stroke="rgba(255,255,255,.07)" />)}
              <line x1="50" y1="62" x2="800" y2="62" stroke="#888" strokeDasharray="6 5" />
              <text x="54" y="54" fill="#a1a1a1" fontSize="11" fontFamily="monospace">SAFE LIMIT 60</text>
              <polyline points="70,150 300,118 530,86" fill="none" stroke="#ededed" strokeWidth="2"
                style={{ strokeDasharray: 600, strokeDashoffset: on ? 0 : 600, transition: "stroke-dashoffset 1.4s ease" }} />
              <line x1="530" y1="86" x2="760" y2="34" stroke="#ff6b00" strokeWidth="2" strokeDasharray="6 5" opacity={on ? 1 : 0} style={{ transition: "opacity .8s .8s" }} />
              {pts.map(([x, y], i) => (
                <g key={i} tabIndex="0" onMouseEnter={() => setTip(i)} onFocus={() => setTip(i)} onMouseLeave={() => setTip(null)} style={{ cursor: "pointer" }}>
                  <circle cx={x} cy={y} r="14" fill="transparent" />
                  <circle cx={x} cy={y} r="5" fill="#0a0a0a" stroke={i === 3 ? "#ff6b00" : "#ededed"} strokeWidth="2" />
                  <text x={x} y="222" textAnchor="middle" fill="#666" fontSize="11" fontFamily="monospace">WEEK {i + 1}</text>
                </g>))}
              {tip !== null && <text x={pts[tip][0]} y={pts[tip][1] - 18} textAnchor="middle" fill="#fff" fontSize="13" fontFamily="monospace">
                {[36, 44, 52, 72][tip]}{tip === 3 ? " forecast" : ""}</text>}
            </svg>
          </div>
        </motion.div>
      </div>
    </div></section>
  );
}

/* ---------------- overlays ---------------- */
function Modal({ title, close, children }) {
  useEffect(() => { const h = e => e.key === "Escape" && close(); document.addEventListener("keydown", h); return () => document.removeEventListener("keydown", h); }, [close]);
  return (
    <div className="modal-bg" onClick={close}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title} onClick={e => e.stopPropagation()}>
        <button className="x" onClick={close} aria-label="Close">✕</button>
        {children}
      </div>
    </div>
  );
}
function CallbackModal({ init, close, onDone }) {
  const [f, setF] = useState({ name: "", phone: "", email: "", topic: init.topic || (init.plan ? `Pricing — ${init.plan}` : "Full audit & fix"), time: "As soon as possible", consent: false });
  const [state, setState] = useState({ s: "idle" });
  const set = (k, v) => setF(x => ({ ...x, [k]: v }));
  async function submit(e) {
    e.preventDefault(); setState({ s: "loading" });
    try { await postLead({ type: "callback", plan: init.plan || "", ...f }); setState({ s: "done" }); onDone?.(); }
    catch (err) { setState({ s: "error", error: err.message }); }
  }
  return (
    <Modal title="Free callback" close={close}>
      {state.s === "done" ? (<><h3 className="success" style={{ fontSize: 24 }}>Callback booked</h3>
        <p className="dim">We will call {f.phone} — {f.time.toLowerCase()} — about {f.topic}. The call is at our expense, no obligation.</p>
        <button className="btn" onClick={close}>Done</button></>) : (<>
        <p className="eyebrow">🎧 FREE CALLBACK</p>
        <h3 style={{ fontSize: 26 }}>Specialist callback.</h3>
        <p className="dim">Free. No obligation.</p>
        <form className="leadform" onSubmit={submit}>
          <input required placeholder="Your name *" aria-label="Your name" value={f.name} onChange={e => set("name", e.target.value)} />
          <input required placeholder="Phone number *" aria-label="Phone number" value={f.phone} onChange={e => set("phone", e.target.value)} />
          <select aria-label="Topic" value={f.topic} onChange={e => set("topic", e.target.value)}>
            {["Full audit & fix", "GDPR compliance", "AI-built site flaws", "2027 readiness", "Possible breach", "Pricing", "Trust documents", "Vulnerability disclosure", ...(init.plan ? [`Pricing — ${init.plan}`] : [])]
              .map(t => <option key={t}>{t}</option>)}
          </select>
          <select aria-label="When" value={f.time} onChange={e => set("time", e.target.value)}>
            {["As soon as possible", "Today", "Tomorrow morning", "Tomorrow afternoon"].map(t => <option key={t}>{t}</option>)}
          </select>
          <input type="email" placeholder="Email (optional)" aria-label="Email optional" value={f.email} onChange={e => set("email", e.target.value)} />
          <label className="chk"><input type="checkbox" required checked={f.consent} onChange={e => set("consent", e.target.checked)} />
            <span>I agree to be called about this request. *</span></label>
          {state.s === "error" && <p className="err" role="alert">{state.error}</p>}
          <button className="btn" disabled={state.s === "loading"}>{state.s === "loading" ? "Booking…" : "Call me back — free"}</button>
        </form></>)}
    </Modal>
  );
}
function BriefModal({ close, onDone }) {
  const [email, setEmail] = useState(""); const [consent, setConsent] = useState(false);
  const [state, setState] = useState({ s: "idle" });
  async function submit(e) {
    e.preventDefault(); setState({ s: "loading" });
    try { await postLead({ type: "threat-brief", email, marketing: consent, consent }); setState({ s: "done" }); onDone?.(); }
    catch (err) { setState({ s: "error", error: err.message }); }
  }
  return (
    <Modal title="Weekly threat brief" close={close}>
      {state.s === "done" ? (<><h3 className="success" style={{ fontSize: 24 }}>Subscribed.</h3>
        <button className="btn" onClick={close}>Done</button></>) : (<>
        <p className="eyebrow">VIGILA / THREAT BRIEF</p>
        <h3 style={{ fontSize: 26 }}>Threat brief.</h3>
        <p className="dim">Weekly: AI-builder flaws, GDPR and 2027 rule changes, and the fixes that close them.</p>
        <form className="leadform" onSubmit={submit}>
          <input required type="email" placeholder="Work email" aria-label="Work email" value={email} onChange={e => setEmail(e.target.value)} />
          <label className="chk"><input type="checkbox" required checked={consent} onChange={e => setConsent(e.target.checked)} />
            <span>Send me the weekly threat brief. Unsubscribe anytime. *</span></label>
          {state.s === "error" && <p className="err" role="alert">{state.error}</p>}
          <button className="btn" disabled={state.s === "loading"}>Subscribe</button>
        </form>
        <p className="small">Weekly. No spam. Unsubscribe anytime.</p>
        <button onClick={close} style={{ background: "none", border: 0, color: "var(--dim)", padding: 0, textDecoration: "underline" }}>No thanks, my site is already secure.</button>
      </>)}
    </Modal>
  );
}
function ExitModal({ close, onDone }) {
  const [mode, setMode] = useState("email");
  const [value, setValue] = useState("");
  const [state, setState] = useState({ s: "idle" });
  async function submit(e) {
    e.preventDefault(); setState({ s: "loading" });
    try {
      await postLead({ type: "exit-intent", email: mode === "email" ? value : "", phone: mode === "phone" ? value : "", consent: true, marketing: false });
      setState({ s: "done" }); onDone?.();
    } catch (err) { setState({ s: "error", error: err.message }); }
  }
  return (
    <Modal title="Before you go" close={close}>
      {state.s === "done" ? (<><h3 className="success" style={{ fontSize: 24 }}>{mode === "email" ? "Report on its way." : "Callback booked."}</h3>
        <button className="btn" onClick={close}>Done</button></>) : (<>
        <h3 style={{ fontSize: 26 }}>How exposed are you?</h3>
        <p className="dim">Senior cover starts at €490/month. The scan and the callback are free.</p>
        <div className="chips" style={{ marginBottom: 16 }}>
          <button className={"chip" + (mode === "email" ? " on" : "")} onClick={() => setMode("email")}>Email report</button>
          <button className={"chip" + (mode === "phone" ? " on" : "")} onClick={() => setMode("phone")}>Free callback</button>
        </div>
        <form className="leadform" onSubmit={submit}>
          <input required type={mode === "email" ? "email" : "tel"} placeholder={mode === "email" ? "Work email" : "Phone number"}
            aria-label={mode === "email" ? "Work email" : "Phone number"} value={value} onChange={e => setValue(e.target.value)} />
          {state.s === "error" && <p className="err" role="alert">{state.error}</p>}
          <button className="btn" disabled={state.s === "loading"}>{mode === "email" ? "Send full report" : "Call me back — free"}</button>
        </form>
        <p className="small">No spam. The call is on us.</p>
        <a href="#scanner" onClick={close}>Or run the free scan now →</a>
      </>)}
    </Modal>
  );
}
function botReply(q) {
  const s = q.toLowerCase();
  if (/2027|ai act|resilience/.test(s)) return "GDPR fines already apply (up to €20M/4%). EU AI Act high-risk duties land 2 Dec 2027 and the Cyber Resilience Act applies in full 11 Dec 2027. We prepare your site before both.";
  if (/price|cost|how much|pricing|€/.test(s)) return "Full Audit & Fix from €2,490 one-time. Shield €490/month, Guard €990/month (most chosen), Sentinel €1,990/month — excl. VAT, scope confirmed on a free callback.";
  if (/fine|sanction|gdpr/.test(s)) return "GDPR ceilings reach €10M/2% and €20M/4% of global turnover. Trackers before consent and missing legal pages are the fastest route there — both are in our free scan.";
  if (/fix|repair|remove/.test(s)) return "Yes — senior specialists fix headers, cookies, consent, legal pages and exposed secrets, with your written approval and a re-scan as proof.";
  if (/ai|builder|lovable|v0|bolt|wix/.test(s)) return "AI-built sites usually ship trackers before consent, no CSP/HSTS, insecure cookies and invented claims. Run the free scan and we will rank yours.";
  if (/team|senior|who|specialist/.test(s)) return "A specialised senior team: security architect, offensive specialist, GDPR counsel, infrastructure engineer, AI/2027 analyst and monitoring lead.";
  if (/report/.test(s)) return "The free scan shows your real score, problem counts by severity and category, and up to two examples. The full findings, evidence and fixes are unlocked on a free specialist call.";
  if (/privacy|data/.test(s)) return "We keep your domain, findings and the contact details you submit. Never sold, marketing consent always separate. Full detail in the Privacy Policy.";
  if (/scan|check|test/.test(s)) return "Enter your domain in the hero scanner — passive, seconds, no login. It checks 33 weighted items and scores you out of 100.";
  if (/callback|call|talk|human/.test(s)) return "Tap “Free callback” and a senior specialist calls you at our expense, at a time you choose.";
  if (/hello|hi|hey/.test(s)) return "Hello — want me to explain the free scan, the fixes, or the 2027 deadlines?";
  return "I can help with the free scan, fixes, pricing, GDPR fines and 2027 deadlines — or tap Free callback to talk to a specialist. Leave your email here and we will reply in writing.";
}
function Chat({ open, auto, setOpen, onCallback, onDone }) {
  const [msgs, setMsgs] = useState([{ from: "bot", text: "Welcome to VIGILA. I can explain the free scan, the fixes, pricing and the 2027 deadlines — or connect you to a specialist for a free callback." }]);
  const [input, setInput] = useState("");
  const sentLead = useRef(false);
  const boxRef = useRef(null);
  useEffect(() => { boxRef.current?.scrollTo({ top: 99999 }); }, [msgs, open]);
  function send(text) {
    const q = (text ?? input).trim(); if (!q) return;
    setInput(""); setMsgs(m => [...m, { from: "user", text: q }]);
    const email = q.match(/[^\s@]+@[^\s@]+\.[^\s@]+/)?.[0];
    setTimeout(async () => {
      if (email && !sentLead.current) {
        sentLead.current = true;
        try { await postLead({ type: "chat", email, consent: true, message: q }); onDone?.();
          setMsgs(m => [...m, { from: "bot", text: "Thanks — your email is saved and a specialist will reply in writing. Anything else about the scan or pricing?" }]);
        } catch (e) { sentLead.current = false; setMsgs(m => [...m, { from: "bot", text: e.message }]); }
      } else setMsgs(m => [...m, { from: "bot", text: botReply(q) }]);
    }, 450);
  }
  return (<>
    {open && (<>
      {!auto && <button className="chat-overlay" aria-label="Close chat" onClick={() => setOpen(false)} />}
      <div className="chatpanel" role="dialog" aria-label="VIGILA support chat">
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "14px 16px", borderBottom: "1px solid var(--border)" }}>
          <img src="/vigila-logo.png" alt="" aria-hidden="true" width="30" height="26" style={{display:"block"}} /><div style={{ flex: 1 }}><b>VIGILA support</b><div className="small">Instant answers</div></div>
          <button className="btn ghost small" onClick={onCallback}>Free callback</button>
          <button onClick={() => setOpen(false)} aria-label="Close chat" style={{ background: "none", border: 0, color: "var(--dim)", fontSize: 18 }}>✕</button>
        </div>
        <div className="chat-msgs" ref={boxRef}>
          {msgs.map((m, i) => <div key={i} className={"msg " + m.from}>{m.text}</div>)}
        </div>
        <div className="chips" style={{ padding: "0 14px 10px" }}>
          {["How does the scan work?", "Can you fix it?", "What changes in 2027?", "How much?"].map(q =>
            <button key={q} className="chip" onClick={() => send(q)}>{q}</button>)}
          <button className="chip" onClick={onCallback}>Talk to a specialist</button>
        </div>
        <form onSubmit={e => { e.preventDefault(); send(); }} style={{ display: "flex", gap: 8, padding: 14, borderTop: "1px solid var(--border)" }}>
          <input className="field" placeholder="Write here…" aria-label="Chat message" value={input} onChange={e => setInput(e.target.value)} />
          <button className="btn small" aria-label="Send">Send</button>
        </form>
      </div></>)}
    <button className="chatbtn" onClick={() => setOpen(!open)} aria-label="Open support chat" aria-expanded={open}>
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M21 12a8 8 0 0 1-8 8H4l2-3a8 8 0 1 1 15-5Z" /><path d="M8.5 11h7M8.5 14h4" /></svg>
      <span className="badge" />
    </button>
  </>);
}
