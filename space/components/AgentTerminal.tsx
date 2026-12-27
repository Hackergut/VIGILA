import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import { api, type ApiResponse } from "../api";
import { AnsiLine, CliBanner, KaliPrompt, TerminalHeader } from "./Terminal";

/* VIGILA Agent terminal — a live preview of the installed agent,
 * not a downloadable tool. Commands run against the real scanner
 * action (45 passive checks; the web result is the teaser — score,
 * counts, categories, example findings, rest locked). The agent
 * itself is installed for an authorized domain by a specialist:
 * GDPR-specialist analysis, domain vulnerability discovery and
 * every flaw intercepted into one prioritized fix queue. There is
 * no public file to download, by design. */

type Scan = ApiResponse<typeof api, "scanSite">;
type Line = { text: string; tone?: "cmd" | "ok" | "warn" | "fail" | "dim" | "accent" };

const HELP: Line[] = [
  { text: "vigila agent — GDPR specialist + domain vulnerability analysis (45 passive checks)", tone: "accent" },
  { text: "  scan <domain>      intercept every flaw: score, problems by severity and category" },
  { text: "  gdpr <domain>      GDPR specialist view: Art. 13 policy content, consent" },
  { text: "                     quality, transfers, minimisation, cookie inventory…" },
  { text: "  headers <domain>   encryption + security headers view" },
  { text: "  dns <domain>       SPF · DMARC · MX · CAA · dangling CNAME view" },
  { text: "  install <domain>   install the agent on your domain (authorized enrollment)" },
  { text: "  report             download the last scan summary as JSON" },
  { text: "  version · clear · help", tone: "dim" },
  { text: "The agent is not downloadable. It is installed for your domain after", tone: "dim" },
  { text: "authorization checks, then watches it and queues every flaw to correct.", tone: "dim" },
];

const CATEGORY_FILTERS: Record<string, string[]> = {
  gdpr: ["GDPR specialist", "Legal pages", "Trackers & consent", "Cookies & sessions", "Forms"],
  headers: ["Encryption", "Headers", "Delivery"],
  dns: ["DNS & email"],
};

function scanLines(scan: Scan, command: string): Line[] {
  if (!scan.ok) {
    return [{ text: "vigila: " + (scan.error ?? "scan failed"), tone: "fail" }];
  }
  const lines: Line[] = [
    {
      text: `score ${scan.score}/100 · grade ${scan.grade} · ${scan.problems} flaw(s) of ${scan.meta.checks} checks · ${scan.meta.responseMs ?? "—"}ms`,
      tone: "accent",
    },
    {
      text: `critical ${scan.counts.critical} · high ${scan.counts.high} · medium ${scan.counts.medium} · low ${scan.counts.low} · ok ${scan.counts.ok} · cookies ${scan.meta.cookies} · trackers ${scan.meta.trackers} · third parties ${scan.meta.thirdParties}`,
      tone: "dim",
    },
  ];
  const filter = CATEGORY_FILTERS[command];
  const categories = filter
    ? scan.categoryCounts.filter((c) => filter.includes(c.category))
    : scan.categoryCounts;
  for (const c of categories) {
    lines.push({
      text: `${c.problems > 0 ? "✗" : "✓"} ${c.category.padEnd(22)} ${c.problems}/${c.total} flaw(s)`,
      tone: c.problems > 0 ? "warn" : "ok",
    });
  }
  const examples = scan.findings.filter((f) => !f.locked);
  for (const f of examples) {
    lines.push({ text: `  intercepted [${f.severity.toUpperCase()}] ${f.title} (${f.category})`, tone: "warn" });
  }
  if (scan.lockedProblems > 0) {
    lines.push({
      text: `🔒 ${scan.lockedProblems} flaw(s) locked on the web — full evidence, fixes and GDPR articles in the installed agent's fix queue.`,
      tone: "dim",
    });
  }
  lines.push({ text: "type `install yoursite.com` to put the agent on this domain · `report` for the summary JSON", tone: "dim" });
  return lines;
}

export default function AgentTerminal({
  lastScan,
  onInstall,
}: {
  lastScan: Scan | null;
  onInstall: (domain: string) => void;
}) {
  const [lines, setLines] = useState<Line[]>([
    { text: "VIGILA AGENT 1.0.0 — live preview, real scanner. Type `help`.", tone: "accent" },
    { text: "Try: scan yoursite.com — then install yoursite.com", tone: "dim" },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [historyIdx, setHistoryIdx] = useState(-1);
  const [ownScan, setOwnScan] = useState<Scan | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines, busy]);

  const push = (newLines: Line[]) => setLines((prev) => [...prev.slice(-220), ...newLines]);

  const run = async (raw: string) => {
    const trimmed = raw.trim().replace(/^vigila\s+/i, "").replace(/^\$\s*/, "");
    push([{ text: "$ vigila " + trimmed, tone: "cmd" }]);
    if (!trimmed) return;
    setHistory((prev) => [trimmed, ...prev].slice(0, 30));
    setHistoryIdx(-1);
    const [command = "", arg = ""] = trimmed.split(/\s+/);
    const cmd = command.toLowerCase();

    if (cmd === "help") { push(HELP); return; }
    if (cmd === "clear") { setLines([]); return; }
    if (cmd === "version") {
      push([{ text: "vigila-agent 1.0.0 · 45 checks · installed per authorized domain · not a public download" }]);
      return;
    }
    if (cmd === "download") {
      push([
        { text: "vigila: there is no downloadable file — by design.", tone: "warn" },
        { text: "The agent is installed for your domain after authorization checks,", tone: "dim" },
        { text: "so its full GDPR + vulnerability analysis stays tied to domains you control.", tone: "dim" },
        { text: "run:  install yoursite.com", tone: "accent" },
      ]);
      return;
    }
    if (cmd === "install") {
      if (!arg) {
        push([{ text: "usage: vigila install <domain>   (example: vigila install yoursite.com)", tone: "warn" }]);
        return;
      }
      push([
        { text: `enrollment opened for ${arg} — complete the install form below.`, tone: "ok" },
        { text: "1. we verify you control or may audit the domain", tone: "dim" },
        { text: "2. a specialist provisions the agent for that domain", tone: "dim" },
        { text: "3. first sweep: GDPR analysis + domain vulnerabilities", tone: "dim" },
        { text: "4. every flaw intercepted lands in one fix queue to correct", tone: "dim" },
      ]);
      onInstall(arg);
      return;
    }
    if (cmd === "report") {
      const scan = ownScan ?? lastScan;
      if (!scan?.ok) {
        push([{ text: "vigila: no scan yet — run `scan yoursite.com` first.", tone: "warn" }]);
        return;
      }
      const url = URL.createObjectURL(
        new Blob([JSON.stringify(scan, null, 2)], { type: "application/json" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = `vigila-scan-${scan.domain}.json`;
      link.click();
      URL.revokeObjectURL(url);
      push([{ text: `summary downloaded: vigila-scan-${scan.domain}.json (web teaser — complete analysis in the installed agent)`, tone: "ok" }]);
      return;
    }
    if (["scan", "gdpr", "headers", "dns"].includes(cmd)) {
      if (!arg) {
        push([{ text: `usage: vigila ${cmd} <domain>   (example: vigila ${cmd} yoursite.com)`, tone: "warn" }]);
        return;
      }
      setBusy(true);
      push([{ text: `agent running 45 passive checks on ${arg}…`, tone: "dim" }]);
      try {
        const scan = await api.scanSite({ domain: arg });
        setOwnScan(scan);
        push(scanLines(scan, cmd));
      } catch (e) {
        push([{ text: "vigila: " + (e instanceof Error ? e.message : "scan failed, try again"), tone: "fail" }]);
      } finally {
        setBusy(false);
      }
      return;
    }
    push([{ text: `vigila: unknown command "${command}" — type \`help\``, tone: "fail" }]);
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const value = input;
    setInput("");
    void run(value);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      const next = Math.min(history.length - 1, historyIdx + 1);
      if (history[next]) { setHistoryIdx(next); setInput(history[next]); }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const next = historyIdx - 1;
      setHistoryIdx(next);
      setInput(next >= 0 ? (history[next] ?? "") : "");
    }
  };

  const toneCls = (tone?: Line["tone"]) =>
    tone === "cmd" ? "text-[#ededed]"
    : tone === "ok" ? "text-[#a1a1a1]"
    : tone === "warn" ? "text-[#ff9e45]"
    : tone === "fail" ? "text-[#ff6b00]"
    : tone === "accent" ? "text-[#ff6b00]"
    : tone === "dim" ? "text-[#666666]"
    : "text-[#a1a1a1]";

  return (
    <div className="overflow-hidden rounded-[6px] border border-white/10 bg-black">
      <TerminalHeader title="vigila — agent terminal" chip="LIVE PREVIEW" />
      <div className="ssh-screen border-b border-white/[0.07] px-4 py-3 sm:px-5">
        <CliBanner
          title="VIGILA AGENT — GDPR SPECIALIST"
          sub="45 CHECKS · INSTALLED FOR YOUR DOMAIN — NOT DOWNLOADABLE"
        />
      </div>
      <div
        ref={scrollRef}
        className="ssh-screen h-[340px] overflow-y-auto px-4 py-4 sm:h-[380px] sm:px-5"
        role="log"
        aria-label="VIGILA agent terminal output"
        onClick={() => inputRef.current?.focus()}
      >
        <div className="font-mono2 text-[12.5px] leading-6 sm:text-[13px]">
          {lines.map((line, i) =>
            line.tone === "cmd" ? (
              <div key={i} className="whitespace-pre-wrap break-words">
                <KaliPrompt command={line.text.replace(/^\$ /, "")} />
              </div>
            ) : (
              <p key={i} className={`whitespace-pre-wrap break-words ${toneCls(line.tone)}`}>
                <AnsiLine text={line.text} />
              </p>
            ),
          )}
          {busy && <p className="pulse-dot text-[#ff9e45]">scanning…</p>}
        </div>
      </div>
      <form onSubmit={onSubmit} className="border-t border-white/10 bg-black px-4 py-3 sm:px-5">
        <p aria-hidden="true" className="font-mono2 whitespace-nowrap text-[13px] leading-6">
          <span className="text-[#666666]">{"┌──("}</span>
          <span className="font-bold text-[#ff6b00]">vigila@shield</span>
          <span className="text-[#666666]">)-[</span>
          <span className="text-[#ff9e45]">~</span>
          <span className="text-[#666666]">]</span>
        </p>
        <div className="flex items-center gap-2">
        <label htmlFor="vigila-agent-input" className="font-mono2 shrink-0 text-[13px] leading-6">
          <span className="text-[#666666]">└─</span>
          <span className="font-bold text-[#ff6b00]">$ vigila</span>
        </label>
        <input
          id="vigila-agent-input"
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          disabled={busy}
          autoCapitalize="none"
          autoCorrect="off"
          autoComplete="off"
          spellCheck={false}
          placeholder={busy ? "scanning…" : "scan yoursite.com"}
          aria-label="VIGILA agent command — try: scan yoursite.com, gdpr yoursite.com, install yoursite.com, help"
          className="font-mono2 min-w-0 flex-1 bg-transparent text-[13px] text-[#ededed] outline-none placeholder:text-[#444444] disabled:opacity-50"
        />
        <button
          type="submit"
          disabled={busy}
          className="font-mono2 shrink-0 rounded-[6px] border border-white/15 px-3 py-1.5 text-xs text-[#ededed] transition-colors hover:border-[#ff6b00]/60 disabled:opacity-50"
        >
          {busy ? "Running…" : "Run ↵"}
        </button>
        </div>
      </form>
      <div className="font-mono2 flex flex-wrap gap-1.5 border-t border-white/10 px-4 py-3 sm:px-5" aria-label="Quick agent commands">
        {["help", "gdpr yoursite.com", "headers yoursite.com", "dns yoursite.com", "install yoursite.com"].map((quick) => (
          <button
            key={quick}
            type="button"
            disabled={busy}
            onClick={() => {
              if (quick.includes("yoursite.com")) {
                setInput(quick);
                inputRef.current?.focus();
              } else {
                void run(quick);
              }
            }}
            className="rounded-full border border-white/12 px-3 py-1 text-[11px] text-[#a1a1a1] transition-colors hover:border-[#ff6b00]/60 hover:text-[#ededed] disabled:opacity-50"
          >
            └─$ vigila {quick}
          </button>
        ))}
      </div>
    </div>
  );
}
