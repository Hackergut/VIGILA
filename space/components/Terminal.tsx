import { memo, type ReactNode } from "react";
const vigilaLogo = "/space-assets/vigila-logo.png";
const vigilaLogo128 = "/space-assets/vigila-logo-128.png";
const vigilaLogo256 = "/space-assets/vigila-logo-256.png";

/* VIGILA terminal system — ONE logo everywhere: Sergut's exact
 * orange two-wing mark (assets/vigila-logo.png), naked, never an
 * ASCII redraw, never a variant. Terminals pair it with one text
 * column (CliBanner compact, NeofetchCard for the SSH MOTD). */

type MarkSize = "sm" | "md" | "lg";

/* Fixed display sizes, logo ratio 512x449 preserved exactly. */
const MARK_SIZE: Record<MarkSize, { width: number; height: number }> = {
  sm: { width: 72, height: 63 },
  md: { width: 96, height: 84 },
  lg: { width: 137, height: 120 },
};

/** The exact VIGILA wings, naked. Decorative: the real name is
 *  always in nearby accessible text. */
export const LogoMark = memo(function LogoMark({
  size = "sm",
  className = "",
}: {
  size?: MarkSize;
  className?: string;
}) {
  const { width, height } = MARK_SIZE[size];
  return (
    <img
      src={vigilaLogo}
      srcSet={`${vigilaLogo128} 128w, ${vigilaLogo256} 256w, ${vigilaLogo} 512w`}
      sizes={`${width}px`}
      width={width}
      height={height}
      alt=""
      aria-hidden="true"
      loading="lazy"
      decoding="async"
      className={`logo-img shrink-0 select-none ${className}`}
      style={{ width, height }}
    />
  );
});

/** Lockup: exact wings + VIGILA wordmark with tagline.
 *  Used outside terminals: agent header, surfaces card.
 *  Inside terminals use CliBanner / NeofetchCard instead. */
export const AsciiBanner = memo(function AsciiBanner({
  size = "md",
  className = "",
}: {
  size?: MarkSize;
  className?: string;
}) {
  const wordCls =
    size === "lg"
      ? "text-[52px] tracking-[0.08em]"
      : size === "sm"
        ? "text-[30px] tracking-[0.06em]"
        : "text-[40px] tracking-[0.07em]";
  const tagCls = size === "sm" ? "text-[8.5px]" : "text-[10px]";
  return (
    <span aria-hidden="true" className={`inline-flex select-none items-center gap-3.5 ${className}`}>
      <LogoMark size={size} />
      <span className="flex flex-col gap-1.5">
        <span className={`font-mono2 font-bold leading-none text-[#ededed] ${wordCls}`}>
          VIGILA
        </span>
        <span className={`font-mono2 leading-none tracking-[0.28em] text-[#ff6b00] ${tagCls}`}>
          CYBERSECURITY · GDPR
        </span>
      </span>
    </span>
  );
});

/** Compact CLI identity strip: exact wings + ONE text column
 *  (title + sub-line). One logo per terminal, never stacked. */
export const CliBanner = memo(function CliBanner({
  title,
  sub,
  className = "",
}: {
  title: string;
  sub: string;
  className?: string;
}) {
  return (
    <span aria-hidden="true" className={`inline-flex min-w-0 items-center gap-4 ${className}`}>
      <LogoMark size="sm" />
      <span className="font-mono2 min-w-0">
        <span className="block text-[12px] font-bold leading-5 tracking-[0.16em] text-[#ededed]">
          {title}
        </span>
        <span className="block text-[10.5px] leading-4 tracking-[0.14em] text-[#a1a1a1]">
          {sub}
        </span>
      </span>
    </span>
  );
});

/* ---- VIGILA CLI system (Sergut, 2026-12-25) ----
 * ONE logo per terminal, never stacked duplicates: the exact
 * orange wings + one text column (CliBanner for compact
 * strips, NeofetchCard for the SSH login MOTD). ANSI-coloured
 * output and the two-line Kali prompt frame everywhere. ANSI
 * roles stay inside the VIGILA palette — bold white, grey dim,
 * orange accent, light orange warning. No green/blue/red. */

/** Colour the command part of a shell line: command white,
 *  flags light orange, paths and operators grey. */
function CommandTokens({ text }: { text: string }) {
  const parts = text.split(/(--[a-z-]+|\/[^\s]*|&&|\||~)/g);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        const cls = part.startsWith("--")
          ? "text-[#ff9e45]"
          : part.startsWith("/") || part === "&&" || part === "|" || part === "~"
            ? "text-[#a1a1a1]"
            : "text-[#ededed]";
        return (
          <span key={i} className={cls}>
            {part}
          </span>
        );
      })}
    </>
  );
}

/** The two-line Kali prompt frame, VIGILA colours:
 *    ┌──(vigila@shield)-[~]
 *    └─$ command
 *  Frame grey, user@host exact orange bold, path light orange. */
export function KaliPrompt({
  command = "",
  user = "vigila",
  host = "shield",
  path = "~",
  caret = false,
  className = "",
}: {
  command?: string;
  user?: string;
  host?: string;
  path?: string;
  caret?: boolean;
  className?: string;
}) {
  return (
    <span className={`block ${className}`}>
      <span className="block whitespace-nowrap">
        <span className="text-[#666666]">{"┌──("}</span>
        <span className="font-bold text-[#ff6b00]">{`${user}@${host}`}</span>
        <span className="text-[#666666]">)-[</span>
        <span className="text-[#ff9e45]">{path}</span>
        <span className="text-[#666666]">]</span>
      </span>
      <span className="block break-words">
        <span className="text-[#666666]">└─</span>
        <span className="font-bold text-[#ff6b00]">$ </span>
        <CommandTokens text={command} />
        {caret && <TermCaret />}
      </span>
    </span>
  );
}

/** Render a stored shell line (`user@host:~$ command` or
 *  `$ command`) as the two-line Kali prompt frame. */
export function KaliCmdLine({ text, caret = false }: { text: string; caret?: boolean }) {
  const full = text.match(/^([\w-]+)@([\w-]+):([^$]*)\$\s?(.*)$/);
  if (full) {
    return (
      <KaliPrompt
        user={full[1]}
        host={full[2]}
        path={full[3] || "~"}
        command={full[4] ?? ""}
        caret={caret}
      />
    );
  }
  return <KaliPrompt command={text.replace(/^\$\s?/, "")} caret={caret} />;
}

/** ANSI-style output colouring, VIGILA palette only: [BLOCKED] /
 *  [FAIL] / ✗ exact orange bold, [WARN] light orange, [OK] / ✓
 *  bold white, [SCAN] / [INFO] grey, flags light orange, paths
 *  grey, numbers white. Base colour is inherited from the line. */
export const AnsiLine = memo(function AnsiLine({ text }: { text: string }) {
  const parts = text.split(
    /(\[(?:OK|BLOCKED|WARN|SCAN|FAIL|INFO|CRITICAL|HIGH|MEDIUM|LOW)\]|✓|✗|--[a-z-]+|\/[^\s]*|"[^"]*"|\b\d+(?:\/100|\.\d+)?%?\b)/g,
  );
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        const cls =
          part === "[BLOCKED]" || part === "[FAIL]" || part === "[CRITICAL]" || part === "✗"
            ? "font-bold text-[#ff6b00]"
            : part === "[WARN]" || part === "[HIGH]" || part.startsWith("--") || part.startsWith('"')
              ? "text-[#ff9e45]"
              : part === "[OK]" || part === "✓"
                ? "font-bold text-[#ededed]"
                : part === "[SCAN]" || part === "[INFO]" || part.startsWith("/")
                  ? "text-[#666666]"
                  : /^\d/.test(part)
                    ? "text-[#ededed]"
                    : undefined;
        return (
          <span key={i} className={cls}>
            {part}
          </span>
        );
      })}
    </>
  );
});

/** Neofetch-style login MOTD: exact wings + host info
 *  column, side by side like a real shell login — the single
 *  logo of the SSH terminal. Mark is lg on desktop (height
 *  matches the info column), sm on phones so the two columns
 *  never wrap apart. Labels sit in one aligned grid column. */
export const NeofetchCard = memo(function NeofetchCard({
  compact = false,
}: {
  compact?: boolean;
}) {
  const rows: Array<[string, string]> = compact
    ? [
        ["Checks", "45 passive · free scan"],
        ["Agent", "installable · authorized domains"],
        ["GDPR ceiling", "€20M or 4% turnover"],
      ]
    : [
        ["Role", "GDPR specialist · domain vulnerabilities"],
        ["Checks", "45 passive · free scan ~30s"],
        ["Agent", "installable · authorized domains only"],
        ["Audit & Fix", "from €2,490 one-time"],
        ["Guard", "€990/month · up to 3 sites"],
        ["GDPR ceiling", "€20M or 4% turnover"],
      ];
  return (
    <div aria-hidden="true" className="flex items-start gap-5 sm:gap-7">
      <span className="shrink-0 pt-0.5 sm:hidden">
        <LogoMark size="sm" />
      </span>
      <span className="hidden shrink-0 pt-0.5 sm:block">
        <LogoMark size="lg" />
      </span>
      <div className="font-mono2 min-w-0 text-[12px] leading-5 sm:text-[12.5px]">
        <p className="font-bold text-[#ff6b00]">vigila@shield</p>
        <p className="text-[#3a3a3a]">{"─".repeat(13)}</p>
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3">
          {rows.map(([k, v]) => (
            <span key={k} className="contents">
              <dt className="whitespace-nowrap font-medium text-[#ff9e45]">{k}:</dt>
              <dd className="min-w-0 break-words text-[#ededed]">{v}</dd>
            </span>
          ))}
        </dl>
        <p className="mt-2 flex gap-1" aria-hidden="true">
          {["#3a3a3a", "#666666", "#a1a1a1", "#ededed", "#ff9e45", "#ff6b00"].map((c) => (
            <span key={c} className="h-2.5 w-4" style={{ background: c }} />
          ))}
        </p>
      </div>
    </div>
  );
});

/** Shared terminal window header: traffic dots, title, status chip. */
export function TerminalHeader({
  title,
  chip,
  right,
}: {
  title: string;
  chip?: string;
  right?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3">
      <span className="font-mono2 flex min-w-0 items-center gap-3 text-[11px] tracking-[0.14em] text-[#a1a1a1]">
        <span className="flex shrink-0 gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full border border-white/25" />
          <span className="h-2.5 w-2.5 rounded-full border border-white/25" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b00]" />
        </span>
        <span className="truncate">{title}</span>
      </span>
      <span className="flex shrink-0 items-center gap-2.5">
        {right}
        {chip && (
          <span className="font-mono2 border border-[#ff6b00]/50 px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#ff6b00]">
            {chip}
          </span>
        )}
      </span>
    </div>
  );
}

/** Colour a shell line, ANSI style: user@host exact orange bold,
 *  path grey, $ orange, command white, flags light orange.
 *  Works for both `vigila@shield:~$ cmd --flag` and
 *  `$ vigila scan host`. For the full two-line frame use
 *  KaliPrompt above. */
export const PromptText = memo(function PromptText({ text }: { text: string }) {
  const cut = text.indexOf("$ ");
  const prompt = cut === -1 ? "" : text.slice(0, cut + 1);
  const rest = cut === -1 ? text : text.slice(cut + 1);
  const hostCut = prompt.indexOf(":");
  return (
    <>
      {prompt &&
        (hostCut > 0 ? (
          <>
            <span className="font-bold text-[#ff6b00]">{prompt.slice(0, hostCut)}</span>
            <span className="text-[#666666]">{prompt.slice(hostCut, -1)}</span>
            <span className="font-bold text-[#ff6b00]">$</span>
          </>
        ) : (
          <span className="font-bold text-[#ff6b00]">{prompt}</span>
        ))}
      <CommandTokens text={rest} />
    </>
  );
});

/** Blinking block caret, shared by every terminal. */
export function TermCaret() {
  return (
    <span
      aria-hidden="true"
      className="caret ml-0.5 inline-block h-4 w-2 translate-y-0.5 bg-[#ff6b00]"
    />
  );
}
