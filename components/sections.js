"use client";
import { useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import FineCalculator from "./FineCalculator";
import { SCENARIOS, DEFENCE_LOG, CODE_TABS, SURFACE, NODES } from "./data";
import { AsciiBanner, AsciiLogo, NeofetchCard, TerminalHeader, PromptText, TermCaret } from "./Terminal";
export const fade = { initial: { opacity: 0, y: 24 }, whileInView: { opacity: 1, y: 0 }, viewport: { once: true, margin: "-80px" }, transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } };
export function Eyebrow({ children }) { return <p className="eyebrow">{children}</p>; }
export function Odometer({ value }) {
  const ref = useRef(null); const [on, setOn] = useState(false);
  useEffect(() => { const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setOn(true); io.disconnect(); } }, { threshold: 0.4 });
    io.observe(el); return () => io.disconnect(); }, []);
  return (<div className="odometer" ref={ref} aria-label={value}>
    {value.split("").map((ch, i) => /\d/.test(ch)
      ? <span className="digit" key={i}><span style={{ transform: on ? `translateY(-${Number(ch) * 1.15}em)` : "none" }}>{[0,1,2,3,4,5,6,7,8,9].map(n => <span key={n} style={{ display: "block", height: "1.15em" }}>{n}</span>)}</span></span>
      : <span key={i}>{ch}</span>)}
  </div>);
}
export function CopyBtn({ text }) {
  const [done, setDone] = useState(false);
  return <button className="btn ghost small" onClick={async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1600); } catch {} }}>{done ? "Copied" : "Copy"}</button>;
}

export function GdprSection() {
  const rows = [
    ["Trackers before consent", "Tags fire before choice.", "Art. 6/7 — consent first."],
    ["Cookies without flags", "Missing Secure/HttpOnly/SameSite.", "Art. 32 — protect data."],
    ["No privacy page", "Collection unexplained.", "Art. 13/14 — transparency duty."],
    ["Missing security headers", "No CSP, HSTS, frame protection.", "Art. 32 — technical measures."],
    ["Forms that leak data", "Unsafe collection or storage.", "Art. 5+32 — minimise. Prove."],
    ["Secrets in the frontend", "Client keys are public.", "Art. 32+33 — 72h reporting."],
  ];
  const tiers = [
    ["€20M or 4%", "global turnover", "Consent/rights violations."],
    ["€10M or 2%", "global turnover", "Weak security/records."],
    ["€15M or 3% · 2027", "AI Act · 2 Dec 2027", "High-risk AI duties."],
    ["€15M or 2.5% · 2027", "CRA · 11 Dec 2027", "Secure. Patched."],
  ];
  return (
    <section id="gdpr"><div className="wrap">
      <motion.div {...fade}><h2>Small flaws. Big fines.</h2></motion.div>
      <div className="grid g3" style={{ marginTop: 36 }}>
        {rows.map(([t, p, art], i) => (
          <motion.article className="card" key={t} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}>
            <span className="tag orange">{art.split(" — ")[0]}</span><h3>{t}</h3><p>{p}</p>
            <p style={{ marginTop: 12, color: "var(--text)" }}><span className="warn">→</span> {art}</p>
          </motion.article>))}
      </div>
      <div className="grid g4" style={{ marginTop: 16 }}>
        {tiers.map(([big, sub, p], i) => (
          <motion.article className="card fine-card" key={big} {...fade} transition={{ ...fade.transition, delay: i * 0.06 }}>
            <div className="fine-big">{big}</div>
            <p className="fine-sub">{sub}</p>
            <p style={{ marginTop: 10 }}>{p}</p>
          </motion.article>))}
      </div>
      <div style={{marginTop:16}}><FineCalculator/></div><p className="lead" style={{ marginTop: 28, maxWidth: 760 }}>No guarantee. Proof instead.</p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginTop: 20 }}>
        <a className="btn" href="/#scanner">Free scan</a>
        <a className="btn ghost" href="/pricing">Plans</a>
      </div>
    </div></section>
  );
}

export function MalwareSection({ onCallback }) {
  const names = Object.keys(SCENARIOS);
  const [tab, setTab] = useState(names[0]);
  const [lines, setLines] = useState(0); const [chars,setChars]=useState(0); const [keyFlash,setKeyFlash]=useState(false);
  const [playing, setPlaying] = useState(false);
  const ref = useRef(null);
  const base = SCENARIOS[tab];
  const sc = base;
  useEffect(() => { setLines(0); setChars(0); }, [tab]);
  useEffect(() => {
    const el = ref.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => setPlaying(e.isIntersecting), { threshold: 0.25 });
    io.observe(el); return () => io.disconnect();
  }, []);
  useEffect(() => {
    if (!playing) return;
    if (lines >= sc.lines.length) {
      const t = setTimeout(() => {
        const i = names.indexOf(tab);
        setTab(names[(i + 1) % names.length]);
      }, 2600);
      return () => clearTimeout(t);
    }
    const cur=sc.lines[lines]||""; const isCmd=cur.startsWith("$")||cur.startsWith("vigila@shield");
    if(chars<cur.length){const t=setTimeout(()=>{setChars(c=>c+1);setKeyFlash(f=>!f);},isCmd?24:7);return()=>clearTimeout(t);}
    const t=setTimeout(()=>{setLines(l=>l+1);setChars(0);},isCmd?260:120); return()=>clearTimeout(t);
  }, [playing, lines, chars, sc, tab]);
  const [logIdx, setLogIdx] = useState(0);
  useEffect(() => { const t = setInterval(() => setLogIdx(i => i + 1), 2400); return () => clearInterval(t); }, []);
  const log = Array.from({ length: 3 }, (_, i) => DEFENCE_LOG[(logIdx + i) % DEFENCE_LOG.length]);
  return (
    <section id="malware" ref={ref}><div className="wrap">
      <motion.div {...fade}><h2>Attacks blocked live.</h2><p className="lead">Safe simulation.</p></motion.div>
      <div className="grid" style={{ gridTemplateColumns: "2fr 1fr", gap: 16, marginTop: 32 }} id="malware-grid">
        <div className="term">
          <TerminalHeader title="ssh — vigila@shield: ~" chip="SIMULATION" />
          <div className="tabs" role="tablist">
            {names.map(n => <button key={n} role="tab" aria-selected={tab === n} className={tab === n ? "on" : ""} onClick={() => setTab(n)}>{n}</button>)}
          </div>
          <div className="term-body ssh-screen" style={{ minHeight: 420 }}>
            <div className="ssh-top"><div><AsciiLogo /><AsciiBanner size="md" /><p className="ssh-sub">CYBERSECURITY · GDPR · LIVE DEFENCE</p></div><NeofetchCard /></div>
            <p className="dim"># {tab} — simulated session, generic names only</p>
            {sc.lines.slice(0, lines).map((l, i) => (
              <div key={i} className={l.startsWith("$") || l.startsWith("vigila@shield") ? "ssh-cmd" : l.startsWith("[BLOCKED]") || l.startsWith("[CONTAINED]") || l.startsWith("[REMOVED]") ? "warn" : l.startsWith("[OK]") ? "ok" : l.startsWith("[WARN]") ? "warn" : "dim"}><PromptText text={l} /></div>))}
            {lines < sc.lines.length && <div className="ssh-cmd">{(sc.lines[lines]||"").slice(0,chars)}<span className={"caret"+(keyFlash?" key":"")} /></div>}
            {lines >= sc.lines.length && <p className="dim" style={{ marginTop: 14 }}>{sc.fix}</p>}
          </div>
          <div className="ssh-progress" aria-hidden="true"><i style={{ width: (sc.lines.length ? (lines / sc.lines.length) * 100 : 0) + "%" }} /></div>
          <div style={{ display: "flex", gap: 8, padding: "0 20px 20px", flexWrap: "wrap", alignItems: "center" }}>
            <span className="mono dim" style={{ fontSize: 12 }}>● AUTO-LOOP · {sc.meter}</span>
            <span style={{ marginLeft: "auto", display: "flex", gap: 8 }}>
              <a className="btn small" href="/#scanner">Scan free</a>
              <button className="btn ghost small" onClick={onCallback}>Callback</button>
            </span>
          </div>
        </div>
        <div className="term">
          <TerminalHeader title="DEFENCE LOG — DEMO" />
          <div className="term-body">
            {log.map(([tag, text], i) => (
              <div key={logIdx + "-" + i} style={{ marginBottom: 12 }}>
                <span className={tag === "[BLOCKED]" || tag === "[OK]" ? "ok" : tag === "[WARN]" ? "warn" : "dim"}>{tag}</span>
                <span className="dim"> {text}</span>
                <div className="grey" style={{ fontSize: 11 }}>{(i + 1) * 7}s ago · demo</div>
              </div>))}
            <p className="ssh-cmd">vigila@shield:~$ vigila watch --live <TermCaret /></p><a href="/pricing">Guard →</a>
          </div>
        </div>
      </div>
      <style>{`@media(max-width:900px){#malware-grid{grid-template-columns:1fr!important}}`}</style>
      <div style={{ marginTop: 56 }}>
        <h2>Open standards.</h2>
        <div className="grid g4" style={{ marginTop: 28 }}>
          {[["33", "security checks"], ["5", "malware scenarios"], ["8,247", "simulated attempts"], ["2027", "2027 deadline"]]
            .map(([v, l]) => <div className="card" key={l}><Odometer value={v} /><p style={{ marginTop: 8 }}>{l}</p></div>)}
        </div>
      </div>
    </div></section>
  );
}
export function CodeTabs() {
  const names = Object.keys(CODE_TABS);
  const [tab, setTab] = useState("Scan");
  const lines = CODE_TABS[tab];
  return (
    <div className="term" style={{ marginTop: 32 }}>
      <div className="cb-banner"><AsciiBanner size="sm" opacity={0.9} /><div><p>VIGILA AGENT — EXAMPLE OUTPUT</p><span>45 CHECKS · INSTALLED FOR YOUR DOMAIN — NOT DOWNLOADABLE</span></div></div>
      <div className="tabs" role="tablist">
        {names.map(n => <button key={n} role="tab" aria-selected={tab === n} className={tab === n ? "on" : ""} onClick={() => setTab(n)}>{n}</button>)}
        <span style={{ marginLeft: "auto", padding: "6px 12px" }}><CopyBtn text={lines.join("\n")} /></span>
      </div>
      <div className="term-body"><div className="code">
        {lines.map((l, i) => <div key={i}><span className="ln">{i + 1}</span>
          <span className={l.startsWith("[OK]") ? "ok" : l.startsWith("[FAIL]") || l.startsWith("[ALERT]") ? "warn" : l.startsWith("$") ? "" : "dim"}>{l || " "}</span></div>)}
      </div></div>
    </div>
  );
}
export function AttackMap({ onCallback }) {
  const [sel, setSel] = useState("Overview");
  const d = SURFACE[sel] || SURFACE.Overview;
  return (
    <section id="attack-surface"><div className="wrap">
      <motion.div {...fade}><h2>Attack surface.</h2></motion.div>
      <div className="console" style={{ marginTop: 32 }}>
        <aside>
          {["Overview", "Headers", "Cookies", "Trackers", "Forms", "Legal", "Monitoring", "Reports"].map(x =>
            <button key={x} className={sel === x ? "on" : ""} onClick={() => setSel(x)}>{x}</button>)}
        </aside>
        <div className="map">
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }} aria-hidden="true">
            <line x1="8" y1="50" x2="30" y2="50" stroke="#444" strokeDasharray="2 2" />
            {[18, 42, 66, 88].map(y => <line key={y} x1="30" y1="50" x2="55" y2={y} stroke="#333" strokeDasharray="2 2" />)}
            {[18, 42, 66, 88].map(y => <line key={"b" + y} x1="55" y1={y} x2="84" y2="50" stroke="#2a2a2a" strokeDasharray="2 2" />)}
          </svg>
          {NODES.map(([n, x, y, sub]) => (
            <button key={n} className={"node" + (sel === n ? " on" : "")} style={{ left: x, top: y }} onClick={() => setSel(n)}>
              {n}{sub && <small>{sub}</small>}
            </button>))}
        </div>
        <div className="detail" aria-live="polite">
          <span className="tag orange">{d[0]}</span>
          <h3>{d[1]}</h3><p>{d[2]}</p>
          <p className="eyebrow" style={{ marginTop: 18 }}>THE FIX</p><p>{d[3]}</p>
          <p className="grey mono" style={{ fontSize: 12 }}>{d[4]}</p>
          <a className="btn small" href="/#scanner" style={{ marginTop: 10 }}>Scan mine</a>
        </div>
      </div>
    </div></section>
  );
}
