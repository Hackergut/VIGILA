import { useEffect, useState, type ReactNode } from "react";
import { AnsiLine, KaliPrompt } from "./Terminal";

/* VIGILA Docs — editorial documentation layout in the Agent Skills
 * docs pattern (Sergut, 2026-12-25): grouped sidebar with icons and
 * an active page state, editorial headings with anchors, code blocks
 * with copy, reference tables and an interactive checklist.
 * One VIGILA style only: black #000 / panel #0a0a0a / raised #161616,
 * white #ededed, greys #a1a1a1 / #666666, single accent orange
 * #ff6b00 (light #ff9e45), radius 6 small / 12 panels, bold sans
 * titles, OpenMono for labels and code. No other colour, anywhere.
 * Content is the service as it already works on this page: 45 passive
 * checks, teaser report, installable Agent after authorization
 * verification (never a public download), published prices. */

function Icon({ d, size = 16 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={d} />
    </svg>
  );
}

const P = {
  bolt: "M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z",
  cycle: "M21.9 12a9.9 9.9 0 1 1-2.3-6.4M21.5 3v5h-5",
  code: "m8 6-6 6 6 6M16 6l6 6-6 6",
  layers: "m12 3 9 5-9 5-9-5 9-5zM3 13l9 5 9-5",
  scan: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M3 12h18",
  alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  check: "M20 6 9 17l-5-5",
  list: "M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01",
  tag: "M12 2H2v10l9.3 9.3a1 1 0 0 0 1.4 0l8.6-8.6a1 1 0 0 0 0-1.4L12 2zM7 7h.01",
  copy: "M8 8h12v12H8zM4 4h12v12",
  arrow: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 18l-6-6 6-6",
  shield: "M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z",
};

type DocPage = { id: string; label: string; icon: string };
const DOC_GROUPS: Array<{ label: string | null; pages: DocPage[] }> = [
  { label: null, pages: [{ id: "docs-quickstart", label: "Quickstart", icon: P.bolt }] },
  {
    label: "Install",
    pages: [
      { id: "docs-how", label: "How VIGILA works", icon: P.cycle },
      { id: "docs-agent", label: "Install the Agent", icon: P.code },
      { id: "docs-scopes", label: "Scopes & cadence", icon: P.layers },
    ],
  },
  {
    label: "Reference",
    pages: [
      { id: "docs-checks", label: "The 45 checks", icon: P.scan },
      { id: "docs-severity", label: "Severity & fix queue", icon: P.alert },
      { id: "docs-checklist", label: "GDPR checklist", icon: P.list },
      { id: "docs-plans", label: "Plans", icon: P.tag },
    ],
  },
];
const ALL_PAGES = DOC_GROUPS.flatMap((g) => g.pages);

/* ---------- editorial primitives (one style, reused everywhere) ---------- */

function DocH2({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="group scroll-mt-28 border-t border-white/[0.08] pt-10 font-display text-[26px] font-bold leading-tight tracking-[-0.02em] text-[#ededed] first:border-t-0 first:pt-0">
      <a href={`#${id}`} className="inline-flex items-baseline gap-2" aria-label={`${typeof children === "string" ? children : "Section"} — link to this heading`}>
        {children}
        <span aria-hidden="true" className="text-lg font-medium text-[#ff6b00] opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">#</span>
      </a>
    </h2>
  );
}

function DocH3({ children }: { children: ReactNode }) {
  return <h3 className="mt-8 font-display text-lg font-bold tracking-[-0.01em] text-[#ededed]">{children}</h3>;
}

function DocP({ children }: { children: ReactNode }) {
  return <p className="mt-4 text-[15px] leading-[1.75] text-[#a1a1a1]">{children}</p>;
}

function Code({ children }: { children: ReactNode }) {
  return (
    <code className="font-mono2 rounded-[6px] border border-white/[0.08] bg-[#161616] px-1.5 py-0.5 text-[13px] text-[#ff9e45]">
      {children}
    </code>
  );
}

function Strong({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-[#ededed]">{children}</strong>;
}

/** Docs code block: file header, copy button, orange prompt tokens,
 *  grey comments. Static (docs are read, not typed) and scrolls
 *  inside the block on phones — never the page. */
function DocCode({ title, code }: { title: string; code: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = code;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mt-5 overflow-hidden rounded-[12px] border border-white/10 bg-black">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2">
        <span className="font-mono2 truncate text-xs text-[#a1a1a1]">{title}</span>
        <button
          type="button"
          onClick={copy}
          aria-label={copied ? "Copied" : `Copy ${title}`}
          className={`ml-auto flex h-9 w-9 shrink-0 items-center justify-center rounded-[6px] transition-colors hover:bg-white/5 ${copied ? "text-[#ff6b00]" : "text-[#a1a1a1] hover:text-[#ededed]"}`}
        >
          <Icon d={copied ? P.check : P.copy} size={15} />
        </button>
        <span aria-live="polite" className="sr-only">{copied ? "Copied" : ""}</span>
      </div>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} — example`}>
        <pre className="font-mono2 px-4 py-4 text-[13px] leading-6 text-[#a1a1a1]">
          {code.split("\n").map((line, i) => {
            const isComment = line.trimStart().startsWith("#");
            const isPrompt = line.startsWith("$ ");
            return (
              <div key={i} className="whitespace-pre-wrap break-words sm:whitespace-pre">
                {isPrompt ? (
                  <KaliPrompt command={line.slice(2)} />
                ) : isComment ? (
                  <span className="text-[#666666]">{line || " "}</span>
                ) : (
                  <AnsiLine text={line || " "} />
                )}
              </div>
            );
          })}
        </pre>
      </div>
    </div>
  );
}

/** Reference table: mono header, hairline rows, first column white.
 *  Wraps inside its own scroll region on narrow phones. */
function DocTable({ caption, head, rows }: { caption: string; head: string[]; rows: string[][] }) {
  return (
    <div className="mt-5 overflow-x-auto rounded-[12px] border border-white/10" tabIndex={0} role="region" aria-label={caption}>
      <table className="w-full border-collapse text-left text-[13px] sm:min-w-[520px] sm:text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-white/10 bg-[#0a0a0a]">
            {head.map((h) => (
              <th key={h} scope="col" className="font-mono2 px-3 py-3 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666] sm:px-4">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-white/[0.06] transition-colors last:border-b-0 hover:bg-white/[0.02]">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th key={i} scope="row" className="px-3 py-3 align-top font-semibold text-[#ededed] sm:px-4">{cell}</th>
                ) : (
                  <td key={i} className="px-3 py-3 align-top leading-relaxed text-[#a1a1a1] sm:px-4">{cell}</td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Callout({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="mt-5 rounded-[12px] border border-[rgba(255,107,0,0.35)] bg-[#0a0a0a] p-4 sm:p-5">
      <p className="font-mono2 flex items-center gap-2 text-[11px] font-medium uppercase tracking-[0.14em] text-[#ff9e45]">
        <Icon d={P.shield} size={14} /> {label}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[#a1a1a1]">{children}</p>
    </div>
  );
}

/* ---------- interactive GDPR checklist ---------- */

const CHECKLIST: Array<{ group: string; items: string[] }> = [
  {
    group: "Privacy & consent",
    items: [
      "Privacy policy covers Art. 13: controller, purposes, retention, your rights",
      "Reject is as easy as Accept — no pre-ticked boxes",
      "Trackers and session recording load only after consent",
      "Cookie inventory matches what the site actually sets",
    ],
  },
  {
    group: "Security (Art. 32)",
    items: [
      "HTTPS everywhere, with HSTS forcing the secure version",
      "Content-Security-Policy set — injected scripts cannot run",
      "Cookies carry Secure, HttpOnly and SameSite flags",
      "No API keys or secrets exposed in frontend code",
    ],
  },
  {
    group: "Email & trust",
    items: [
      "SPF and DMARC stop others spoofing your domain",
      "security.txt tells researchers how to report a flaw",
    ],
  },
];
const CHECKLIST_TOTAL = CHECKLIST.reduce((n, g) => n + g.items.length, 0);

function GdprChecklist() {
  const [done, setDone] = useState<ReadonlySet<string>>(new Set());
  const toggle = (item: string) =>
    setDone((prev) => {
      const next = new Set(prev);
      if (next.has(item)) next.delete(item);
      else next.add(item);
      return next;
    });
  const pct = Math.round((done.size / CHECKLIST_TOTAL) * 100);
  return (
    <div className="mt-5 rounded-[12px] border border-white/10 bg-[#0a0a0a] p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <p className="font-mono2 text-[11px] uppercase tracking-[0.14em] text-[#666666]">
          Self-check · <span className="text-[#ededed]">{done.size}/{CHECKLIST_TOTAL}</span> · {pct}%
        </p>
        <div className="h-1.5 min-w-32 flex-1 overflow-hidden rounded-full bg-[#161616]" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Checklist progress">
          <div className="h-full rounded-full bg-[#ff6b00] transition-[width] duration-300" style={{ width: `${pct}%` }} />
        </div>
        {done.size > 0 && (
          <button type="button" onClick={() => setDone(new Set())} className="text-sm font-medium text-[#a1a1a1] underline-offset-4 transition-colors hover:text-[#ededed] hover:underline">
            Reset
          </button>
        )}
      </div>
      {CHECKLIST.map((group) => (
        <fieldset key={group.group} className="mt-5">
          <legend className="font-display text-[15px] font-bold text-[#ededed]">{group.group}</legend>
          <ul className="mt-2 divide-y divide-white/[0.06]">
            {group.items.map((item) => {
              const checked = done.has(item);
              return (
                <li key={item}>
                  <label className="flex cursor-pointer items-start gap-3 py-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(item)}
                      className="peer sr-only"
                    />
                    <span
                      aria-hidden="true"
                      className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[6px] border transition-colors peer-focus-visible:outline peer-focus-visible:outline-1 peer-focus-visible:outline-[#ff6b00] ${
                        checked ? "border-[#ff6b00] bg-[#ff6b00] text-black" : "border-white/25 text-transparent"
                      }`}
                    >
                      <Icon d={P.check} size={13} />
                    </span>
                    <span className={`text-sm leading-relaxed ${checked ? "text-[#666666] line-through" : "text-[#a1a1a1]"}`}>{item}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </fieldset>
      ))}
      <p className="mt-4 text-sm leading-relaxed text-[#666666]">
        Not sure about an item? That is exactly what the free scan checks — all {CHECKLIST_TOTAL} points above are part of the 45.
      </p>
    </div>
  );
}

/* ---------- the docs section ---------- */

export default function DocsEditorial() {
  const [active, setActive] = useState<string>("docs-quickstart");

  /* Scrollspy: the heading nearest the top of the viewport owns the
   * sidebar active state. */
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-96px 0px -65% 0px" },
    );
    for (const page of ALL_PAGES) {
      const el = document.getElementById(page.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, []);

  const linkCls = (id: string) =>
    `flex items-center gap-2.5 rounded-[6px] px-3 py-2 text-sm transition-colors ${
      active === id
        ? "bg-[#161616] font-medium text-[#ededed]"
        : "text-[#a1a1a1] hover:bg-white/[0.04] hover:text-[#ededed]"
    }`;

  return (
    <section id="docs" aria-label="VIGILA documentation" className="border-t border-white/[0.08] bg-[#000000]">
      <div className="shell section-pad">
        <div className="grid gap-10 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-14">
          {/* Sidebar — grouped docs navigation (desktop) */}
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <div className="max-h-[calc(100vh-8rem)] overflow-y-auto rounded-[12px] border border-white/[0.08] bg-[#0a0a0a] p-2">
              <nav aria-label="Documentation" className="flex flex-col gap-4 py-2">
                {DOC_GROUPS.map((group, gi) => (
                  <div key={group.label ?? `group-${gi}`} className={`flex flex-col gap-0.5 ${gi > 0 ? "border-t border-white/[0.08] pt-4" : ""}`}>
                    {group.label && (
                      <p className="font-mono2 px-3 pb-1.5 text-[11px] font-medium uppercase tracking-[0.14em] text-[#666666]">
                        {group.label}
                      </p>
                    )}
                    {group.pages.map((page) => (
                      <a
                        key={page.id}
                        href={`#${page.id}`}
                        aria-current={active === page.id ? "page" : undefined}
                        onClick={() => setActive(page.id)}
                        className={linkCls(page.id)}
                      >
                        <span className={active === page.id ? "text-[#ff6b00]" : "text-[#666666]"}>
                          <Icon d={page.icon} />
                        </span>
                        {page.label}
                      </a>
                    ))}
                  </div>
                ))}
              </nav>
            </div>
          </aside>

          {/* Editorial column */}
          <article className="min-w-0 max-w-[760px]">
            <p className="tc-eyebrow">Documentation</p>
            <h2 className="font-display mt-4 text-4xl font-bold leading-[1.1] tracking-[-0.02em] text-[#ededed] lg:text-[44px]">
              VIGILA, explained like docs.
            </h2>
            <p className="mt-4 text-[15px] leading-[1.75] text-[#a1a1a1]">
              Everything on this page, in reference form: how the scan works, how the Agent is
              installed on your domain, what the 45 checks cover, and what each plan includes.
              Plain English, no fine print hidden anywhere else.
            </p>

            {/* Mobile TOC — same pages, wrapped chips */}
            <nav aria-label="Documentation" className="mt-6 flex flex-wrap gap-2 lg:hidden">
              {ALL_PAGES.map((page) => (
                <a
                  key={page.id}
                  href={`#${page.id}`}
                  aria-current={active === page.id ? "page" : undefined}
                  onClick={() => setActive(page.id)}
                  className={`flex items-center gap-2 rounded-full border px-3.5 py-2 text-sm transition-colors ${
                    active === page.id
                      ? "border-[rgba(255,107,0,0.55)] bg-[#161616] font-medium text-[#ededed]"
                      : "border-white/10 text-[#a1a1a1] hover:text-[#ededed]"
                  }`}
                >
                  <span className={active === page.id ? "text-[#ff6b00]" : "text-[#666666]"}>
                    <Icon d={page.icon} size={14} />
                  </span>
                  {page.label}
                </a>
              ))}
            </nav>

            <div className="mt-12 flex flex-col gap-12">
              <div>
                <DocH2 id="docs-quickstart">Quickstart</DocH2>
                <DocP>
                  Start with the free scan. Enter your domain and VIGILA runs <Strong>45 passive
                  checks</Strong> on the public site — headers, cookies, trackers, forms, legal
                  pages and DNS — in about 30 seconds. Nothing is installed and nothing is
                  attacked: the scan only reads what your site already shows every visitor.
                </DocP>
                <DocCode
                  title="terminal — example output"
                  code={[
                    "$ vigila scan yoursite.com",
                    "[SCAN] 45 passive checks — headers, cookies, trackers, DNS",
                    "[WARN] tracker loads before consent",
                    "[WARN] Content-Security-Policy missing",
                    "score  example only · full findings unlock on the call",
                  ].join("\n")}
                />
                <DocP>
                  The free result is a <Strong>teaser</Strong>: your score, real problem counts by
                  severity, and up to two example findings. The full report — every flaw with
                  evidence and the fix — unlocks on a free specialist call, so the details of your
                  weaknesses never sit in a public page.
                </DocP>
              </div>

              <div>
                <DocH2 id="docs-how">How VIGILA works</DocH2>
                <DocP>
                  VIGILA uses <Strong>progressive disclosure</Strong>, the same idea as a good
                  playbook: you see the summary first, the detail when you ask for it, and the
                  fix when you are ready.
                </DocP>
                <ol className="mt-5 flex flex-col gap-4">
                  {[
                    ["Discovery", "The free scan maps your attack surface: 45 checks, a weighted score, and problem counts by severity and category."],
                    ["Activation", "On the specialist call, the full findings unlock — each flaw with redacted evidence, its GDPR article, and the exact fix."],
                    ["Execution", "We fix it for you, or the Agent watches the domain continuously and intercepts every new flaw into one prioritized fix queue."],
                  ].map(([title, text], i) => (
                    <li key={title} className="flex gap-4">
                      <span className="font-mono2 flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border border-[rgba(255,107,0,0.45)] text-xs text-[#ff9e45]">
                        {i + 1}
                      </span>
                      <p className="text-[15px] leading-[1.75] text-[#a1a1a1]">
                        <Strong>{title}.</Strong> {text}
                      </p>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <DocH2 id="docs-agent">Install the Agent</DocH2>
                <DocP>
                  The VIGILA Agent is <Strong>installed for your authorized domain</Strong> — it is
                  not a downloadable file. A GDPR specialist verifies that you own or control the
                  domain, provisions the agent, and runs the first GDPR and vulnerability sweep.
                  Every flaw it intercepts lands in your fix queue, ordered by severity.
                </DocP>
                <DocCode
                  title="terminal — install request"
                  code={[
                    "$ vigila install yoursite.com",
                    "# Not a public download. Authorization is verified first,",
                    "# then a specialist provisions the agent for your domain.",
                    "status  queued → verifying → installing → active",
                  ].join("\n")}
                />
                <DocH3>What you send us</DocH3>
                <DocP>
                  Your name, email and the domain, plus the scopes and cadence below. The form in
                  the <a href="#/agent" className="font-medium text-[#ff9e45] underline-offset-4 hover:underline">Agent section</a> takes
                  a minute and returns a reference like <Code>VG-AGT-XXXXXXXX</Code> with status{" "}
                  <Code>queued</Code>. Nothing is claimed active before verification — that honesty
                  is the product.
                </DocP>
                <Callout label="Authorization first">
                  The Agent only ever watches domains you are authorized for. That is why there is
                  no public download and no instant activation: the verification step is what makes
                  the monitoring lawful.
                </Callout>
              </div>

              <div>
                <DocH2 id="docs-scopes">Scopes &amp; cadence</DocH2>
                <DocP>Pick what the Agent watches, and how often. All three scopes feed the same fix queue.</DocP>
                <DocTable
                  caption="VIGILA Agent scopes"
                  head={["Scope", "What it does", "Output"]}
                  rows={[
                    ["GDPR analysis", "Privacy policy read in full (Art. 13), consent quality, transfers abroad, cookie inventory, controller identity.", "GDPR findings mapped to the article each one risks."],
                    ["Vulnerability finding", "Headers, exposed secrets, forms, third-party scripts, DNS and email anti-spoofing on your domain.", "Flaws with redacted evidence — types and counts, never secret values."],
                    ["Fix queue", "Every intercepted flaw, deduplicated and ordered by severity, ready for the fix sprint.", "One prioritized list. Nothing ships twice."],
                  ]}
                />
                <DocTable
                  caption="VIGILA Agent cadence"
                  head={["Cadence", "Best for"]}
                  rows={[
                    ["Continuous", "Sites that change often — new pages, new trackers, AI-built updates."],
                    ["Daily", "Business sites with regular content or campaign changes."],
                    ["Weekly", "Stable sites that still need a documented watch."],
                  ]}
                />
              </div>

              <div>
                <DocH2 id="docs-checks">The 45 checks</DocH2>
                <DocP>
                  One weighted score out of 100, from 45 passive checks — including 8
                  GDPR-specialist checks that read your privacy policy in full. Grouped, they
                  cover five areas:
                </DocP>
                <DocTable
                  caption="The 45 checks by area"
                  head={["Area", "Examples", "GDPR link"]}
                  rows={[
                    ["Encryption & headers", "HTTPS, HSTS, CSP, clickjacking, referrer and permissions policies.", "Art. 32 — security of processing."],
                    ["Cookies & trackers", "Cookie flags and lifetimes, trackers before consent, session recording.", "Art. 5 + ePrivacy consent."],
                    ["Forms & secrets", "Insecure form actions, exposed keys in frontend code, source maps.", "Art. 32 + Art. 5 integrity."],
                    ["Legal pages & consent", "Privacy/cookie/terms pages verified live, reject parity, pre-ticked boxes.", "Art. 13 + Art. 7 consent."],
                    ["DNS & email", "SPF, DMARC, CAA, dangling subdomains, security.txt.", "Art. 32 + anti-spoofing."],
                  ]}
                />
                <DocP>
                  Passive means passive: no exploits, no brute force, no login attempts, no port
                  scans. The scan is a technical indicator, not a penetration test and not legal
                  advice.
                </DocP>
              </div>

              <div>
                <DocH2 id="docs-severity">Severity &amp; fix queue</DocH2>
                <DocP>
                  Every finding carries a severity, so the fix queue always starts where the risk
                  is highest — not where the list happens to begin.
                </DocP>
                <DocTable
                  caption="Severity levels and fix order"
                  head={["Severity", "Meaning", "Fix order"]}
                  rows={[
                    ["Critical", "Exploitable or unlawful right now — exposed secrets, trackers before consent.", "First, before anything ships."],
                    ["High", "A real opening or a clear GDPR breach waiting for a complaint.", "In the first fix sprint."],
                    ["Medium", "Weakens your defence or your documentation.", "Same sprint, after the highs."],
                    ["Low", "Hardening and hygiene — cheap to close, good to document.", "Batched with the rest."],
                  ]}
                />
                <DocCode
                  title="fix-queue.json — example"
                  code={[
                    "{",
                    '  "domain": "yoursite.com",',
                    '  "queue": [',
                    '    { "flaw": "Tracker before consent", "severity": "critical" },',
                    '    { "flaw": "CSP missing", "severity": "high" },',
                    '    { "flaw": "DMARC p=none", "severity": "medium" }',
                    "  ]",
                    "}",
                  ].join("\n")}
                />
              </div>

              <div>
                <DocH2 id="docs-checklist">GDPR checklist</DocH2>
                <DocP>
                  The ten points owners ask about most, as a self-check. Tick what you are sure
                  about — anything left unticked is worth a scan. GDPR fines already apply today:
                  up to <Strong>€10M or 2%</Strong> of worldwide turnover for security failures
                  (Art. 83(4)), and <Strong>€20M or 4%</Strong> for principles and consent
                  (Art. 83(5)).
                </DocP>
                <GdprChecklist />
              </div>

              <div>
                <DocH2 id="docs-plans">Plans</DocH2>
                <DocP>
                  Senior, done-for-you cover — not a cheap tool. Free scan first, scope confirmed
                  on the call, prices excl. VAT. No checkout, no fake discounts.
                </DocP>
                <DocTable
                  caption="VIGILA plans and prices"
                  head={["Plan", "Price", "Cover"]}
                  rows={[
                    ["Full Audit & Fix", "from €2,490 one-time", "Full-site audit, every flaw fixed, before/after proof."],
                    ["Shield", "€490/month", "1 site, continuous checks and alerts."],
                    ["Guard", "€990/month", "Up to 3 sites, fixes included. Most chosen."],
                    ["Sentinel", "€1,990/month", "Up to 10 sites or custom scope, priority response."],
                  ]}
                />
                <div className="mt-8 flex flex-wrap gap-3">
                  <a href="#/agent" className="tc-btn-primary inline-flex items-center gap-2 px-5 py-3 text-sm">
                    Install the Agent <Icon d={P.arrow} size={15} />
                  </a>
                  <a href="#scanner" className="tc-btn-outline inline-flex items-center gap-2 px-5 py-3 text-sm">
                    Run the free scan
                  </a>
                </div>
              </div>
            </div>

            {/* Prev / next — editorial docs footer */}
            <nav aria-label="More sections" className="mt-14 grid gap-3 border-t border-white/[0.08] pt-8 sm:grid-cols-2">
              <a href="#/agent" className="group rounded-[12px] border border-white/10 bg-[#0a0a0a] p-4 transition-colors hover:border-[rgba(255,107,0,0.4)]">
                <span className="font-mono2 flex items-center gap-2 text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  <Icon d={P.arrowLeft} size={13} /> Previous
                </span>
                <span className="mt-2 block font-display font-bold text-[#ededed]">Install the Agent</span>
              </a>
              <a href="#/pricing" className="group rounded-[12px] border border-white/10 bg-[#0a0a0a] p-4 text-right transition-colors hover:border-[rgba(255,107,0,0.4)]">
                <span className="font-mono2 flex items-center justify-end gap-2 text-[11px] uppercase tracking-[0.14em] text-[#666666]">
                  Next <Icon d={P.arrow} size={13} />
                </span>
                <span className="mt-2 block font-display font-bold text-[#ededed]">Pricing</span>
              </a>
            </nav>
          </article>
        </div>
      </div>
    </section>
  );
}
