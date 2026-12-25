"use client";
import { useEffect, useState } from "react";
import { KaliPrompt, AnsiLine } from "./Terminal";

/* Docs editoriale stile Agent Skills — clone Space cybersecurity-saas v37:
   sidebar raggruppata sticky + scrollspy, headings con ancora #, code block
   con copy, tabelle reference, checklist GDPR interattiva. Palette originale
   VIGILA #000/#0a0a0a/#161616/#ededed/#a1a1a1/#666666 + #ff6b00/#ff9e45. */

const GROUPS = [
  [null, [["quickstart", "Quickstart", "M13 2 3 14h7l-1 8 10-12h-7l1-8z"]]],
  ["Install", [
    ["how-it-works", "How VIGILA works", "M21 12a9 9 0 1 1-3-6.7M21 3v6h-6"],
    ["install-agent", "Install the Agent", "m8 6-6 6 6 6M16 6l6 6-6 6"],
    ["scopes", "Scopes & cadence", "m12 2 9 5-9 5-9-5 9-5zM3 12l9 5 9-5M3 17l9 5 9-5"],
  ]],
  ["Reference", [
    ["checks", "The 45 checks", "M4 4h16v16H4zM8 12h8M12 8v8"],
    ["severity", "Severity & fix queue", "M12 3 2 21h20L12 3zM12 10v5M12 18.5v.5"],
    ["gdpr-checklist", "GDPR checklist", "M8 6h13M8 12h13M8 18h13M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"],
    ["plans", "Plans", "M20 12l-8 8-9-9V4h7l10 8zM7.5 7.5h.01"],
  ]],
];
const IDS = GROUPS.flatMap(([, items]) => items.map(([id]) => id));

function DocH2({ id, children, first }) {
  return <h2 id={id} className={"doc-h2" + (first ? " first" : "")}>{children}<a className="doc-anchor" href={"#" + id} aria-label={"Link to " + children}>#</a></h2>;
}
function DocCode({ title, code }) {
  const [copied, setCopied] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(code); }
    catch {
      const ta = document.createElement("textarea");
      ta.value = code; document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); } catch {}
      ta.remove();
    }
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  }
  return (
    <div className="doc-code">
      <div className="doc-code-head"><span>{title}</span>
        <button type="button" onClick={copy} aria-label={copied ? "Copied" : "Copy code"} className={copied ? "on" : ""}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={copied ? "M20 6 9 17l-5-5" : "M9 9h11v11H9zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"} /></svg>
        </button>
      </div>
      <div className="doc-code-body" tabIndex={0} role="region" aria-label={title}>
        <pre>{code.split("\n").map((line, i) => (
          <span key={i} className="doc-code-line">
            {line.startsWith("$ ") ? <KaliPrompt command={line.slice(2)} />
              : line.startsWith("#") ? <span className="ansi-dim">{line}</span>
              : <AnsiLine text={line} />}
          </span>))}</pre>
      </div>
      <span aria-live="polite" className="sr">{copied ? "Copied" : ""}</span>
    </div>
  );
}
function DocTable({ caption, head, rows }) {
  return (
    <div className="doc-table" tabIndex={0} role="region" aria-label={caption}>
      <table><caption className="sr">{caption}</caption>
        <thead><tr>{head.map(h => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(r => <tr key={r[0]}><th scope="row">{r[0]}</th>{r.slice(1).map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}
const CHECKLIST = [
  ["Privacy & consent", ["Art. 13 privacy policy published and complete", "Reject-all as easy as accept, no pre-ticked boxes", "Trackers load only after consent", "Cookie inventory kept up to date"]],
  ["Security — Art. 32", ["HTTPS everywhere with HSTS", "Content-Security-Policy in place", "Cookies Secure, HttpOnly, SameSite", "No secrets exposed in the frontend"]],
  ["Email & trust", ["SPF and DMARC records published", "security.txt published and current"]],
];
function GdprChecklist() {
  const [done, setDone] = useState(() => new Set());
  const total = CHECKLIST.reduce((n, [, items]) => n + items.length, 0);
  const pct = Math.round((done.size / total) * 100);
  function toggle(key) {
    setDone(prev => { const next = new Set(prev); next.has(key) ? next.delete(key) : next.add(key); return next; });
  }
  return (
    <div className="doc-check">
      <div className="doc-check-head">
        <span>Self-check · {done.size}/{total} · {pct}%</span>
        {done.size > 0 && <button type="button" onClick={() => setDone(new Set())}>Reset</button>}
      </div>
      <div className="doc-check-bar" aria-hidden="true"><i style={{ width: pct + "%" }} /></div>
      {CHECKLIST.map(([group, items]) => (
        <fieldset key={group}><legend>{group}</legend>
          {items.map(item => {
            const key = group + "|" + item, on = done.has(key);
            return (
              <label key={key} className={"doc-check-item" + (on ? " on" : "")}>
                <input type="checkbox" checked={on} onChange={() => toggle(key)} />
                <span className="doc-check-box" aria-hidden="true">{on && <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6 9 17l-5-5" /></svg>}</span>
                <span>{item}</span>
              </label>);
          })}
        </fieldset>))}
      <p className="doc-check-note">Self-check only, stored nowhere. The Agent verifies each point on your real domain.</p>
    </div>
  );
}

export default function DocsEditorial() {
  const [active, setActive] = useState("quickstart");
  useEffect(() => {
    const io = new IntersectionObserver(entries => {
      for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
    }, { rootMargin: "-96px 0px -65% 0px" });
    IDS.forEach(id => { const el = document.getElementById(id); if (el) io.observe(el); });
    return () => io.disconnect();
  }, []);
  return (
    <section id="docs" className="docs"><div className="wrap docs-grid">
      <aside className="docs-side" aria-label="Documentation">
        <div className="docs-side-panel">
          {GROUPS.map(([label, items], gi) => (
            <div key={label || "top"} className={"docs-group" + (gi > 0 ? " sep" : "")}>
              {label && <p className="docs-group-label">{label}</p>}
              {items.map(([id, title, d]) => (
                <a key={id} href={"#" + id} className={"docs-link" + (active === id ? " on" : "")} aria-current={active === id ? "page" : undefined}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
                  {title}
                </a>))}
            </div>))}
        </div>
      </aside>
      <nav className="docs-chips" aria-label="Documentation">
        {GROUPS.flatMap(([, items]) => items).map(([id, title]) => (
          <a key={id} href={"#" + id} className={"docs-chip" + (active === id ? " on" : "")}>{title}</a>))}
      </nav>
      <article className="docs-article">
        <p className="docs-eyebrow">Documentation</p>
        <h2 className="docs-title">VIGILA, explained like docs.</h2>
        <p className="doc-p">What the Agent does, how it is installed on a domain you own or may audit, which checks it runs and how every flaw lands in one prioritized fix queue. No public download: installation happens after authorization is verified.</p>

        <DocH2 id="quickstart" first>Quickstart</DocH2>
        <p className="doc-p">Run the free passive scan first. You get a real score and example findings; the full evidence and fixes unlock with the Agent or a specialist call.</p>
        <DocCode title="terminal — example output" code={"$ vigila scan yoursite.com\n[SCAN] 45 passive checks · TLS, headers, cookies, trackers, DNS\n[WARN] tracker loads before consent\n[WARN] Content-Security-Policy missing\nscore — example only, your domain gets its own"} />

        <DocH2 id="how-it-works">How VIGILA works</DocH2>
        <ol className="doc-steps">
          {[["Discovery", "Passive checks read your public surface: encryption, headers, cookies, trackers, forms, legal pages, DNS and email."],
            ["Activation", "You approve the scope in writing. Nothing is installed and nothing changes before that approval."],
            ["Execution", "Specialists fix the queue in severity order, then the Agent re-checks and monitors for regressions."]]
            .map(([t, p], i) => <li key={t}><span className="doc-step-num">{i + 1}</span><div><h3>{t}</h3><p className="doc-p">{p}</p></div></li>)}
        </ol>
        <div className="doc-callout">
          <p className="doc-callout-label">Authorization first</p>
          <p>The Agent only ever runs on domains you own or are authorized to audit. Ownership is verified before installation — that is why there is no public download.</p>
        </div>

        <DocH2 id="install-agent">Install the Agent</DocH2>
        <p className="doc-p">Request installation for your domain. The request moves through <code>queued → verifying → installing → active</code> and you receive a reference like <code>VG-AGT-XXXXXXXX</code>.</p>
        <DocCode title="terminal — install request" code={"$ vigila install yoursite.com\n# Not a public download. Installed after authorization checks.\nstatus: queued → verifying → installing → active"} />
        <p className="doc-p"><a className="doc-link" href="#agent">Install the Agent →</a></p>

        <DocH2 id="scopes">Scopes &amp; cadence</DocH2>
        <DocTable caption="Agent scopes" head={["Scope", "What it does", "Output"]} rows={[
          ["GDPR analysis", "Privacy policy, consent quality, trackers, transfers, cookie inventory", "Article-mapped findings"],
          ["Vulnerability finding", "Headers, encryption, cookies, forms, secrets, third parties, DNS/email", "Evidence per flaw"],
          ["Fix queue", "Every flaw intercepted, ordered by severity", "Exact correction per item"],
        ]} />
        <DocTable caption="Monitoring cadence" head={["Cadence", "Best for"]} rows={[
          ["Continuous", "Shops and sites that change weekly"],
          ["Daily", "Active marketing sites and funnels"],
          ["Weekly", "Stable brochure sites"],
        ]} />

        <DocH2 id="checks">The 45 checks</DocH2>
        <p className="doc-p">Passive and safe: the scan reads what any visitor can read. It is not a pentest and not legal advice.</p>
        <DocTable caption="Check areas" head={["Area", "Examples", "GDPR link"]} rows={[
          ["Encryption & headers", "TLS, HSTS, CSP, clickjacking, mixed content", "Art. 32"],
          ["Cookies & trackers", "Secure/HttpOnly/SameSite, trackers before consent", "Art. 5"],
          ["Forms & secrets", "Form safety, exposed keys, source maps, SRI", "Art. 32"],
          ["Legal pages & consent", "Privacy/cookie/terms, reject-all, Art. 13 content", "Art. 13 + 7"],
          ["DNS & email", "SPF, DMARC, DKIM, CAA, dangling CNAME", "Art. 32"],
        ]} />

        <DocH2 id="severity">Severity &amp; fix queue</DocH2>
        <DocTable caption="Severity order" head={["Severity", "Meaning", "Fix order"]} rows={[
          ["Critical", "Exploitable now or consent broken", "First"],
          ["High", "Real exposure, fix this week", "Second"],
          ["Medium", "Hardening gap", "Scheduled"],
          ["Low", "Polish and best practice", "Batched"],
        ]} />
        <DocCode title="fix-queue.json — example" code={'{\n  "domain": "yoursite.com",\n  "queue": { "critical": 1, "high": 3, "medium": 4 }\n}'} />

        <DocH2 id="gdpr-checklist">GDPR checklist</DocH2>
        <p className="doc-p">Ten points the Agent verifies on your domain. Tick what you already know is true:</p>
        <GdprChecklist />

        <DocH2 id="plans">Plans</DocH2>
        <DocTable caption="Plans" head={["Plan", "Price", "Cover"]} rows={[
          ["Full Audit & Fix", "from €2,490", "One-off audit, fixes included"],
          ["Shield", "€490/mo", "Monitoring + fixes"],
          ["Guard", "€990/mo", "Monitoring, fixes, priority"],
          ["Sentinel", "€1,990/mo", "Continuous cover, senior team"],
        ]} />
        <p className="doc-p">Prices exclude VAT. Readiness is not certification, and the stacks we check are not clients.</p>
        <div className="doc-cta">
          <a className="btn doc-btn-primary" href="#agent">Install the Agent →</a>
          <a className="btn ghost" href="#scanner">Run the free scan</a>
        </div>

        <nav className="doc-prevnext" aria-label="More">
          <a href="#agent"><span>Previous</span><strong>Install the Agent</strong></a>
          <a href="#pricing" className="next"><span>Next</span><strong>Pricing</strong></a>
        </nav>
      </article>
    </div></section>
  );
}
