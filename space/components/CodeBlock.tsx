import { memo, useEffect, useRef, useState } from "react";
import { CliBanner } from "./Terminal";

/* VIGILA CodeBlock — animate-ui CodeBlock pattern rebuilt in the VIGILA
 * design system (black, hairline stroke, orange accent, OpenMono):
 * header with file title, copy / wrap / replay actions,
 * line numbers, highlighted lines, and code-writing typing with a
 * blinking cursor that starts when the block enters the viewport.
 * No extra dependencies; reduced motion shows the full code at once. */

function Icon({ d, size = 15 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const ICONS = {
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6",
  copy: "M8 8h12v12H8zM4 4h12v12",
  check: "M20 6 9 17l-5-5",
  wrap: "M3 6h18M3 12h15a3 3 0 0 1 0 6h-4M3 18h7M16 15l-3 3 3 3",
  replay: "M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5",
};

/** Lightweight VIGILA syntax colouring: commands and risks in orange,
 *  values in light orange, flags dimmed, the rest grey. */
const CodeTokens = memo(function CodeTokens({ text }: { text: string }) {
  const parts = text.split(
    /(\$ vigila\b|\[(?:OK|BLOCKED|WARN|SCAN)\]|\b(?:MISSING|NOT SET|FOUND|PARTIAL|HIGH|p=none)\b|yoursite\.com|"[^"]*"|--[a-z-]+|\b\d+(?:\/100|\.\d+)?s?\b)/g,
  );
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        const cls =
          part === "$ vigila" || part === "[BLOCKED]" || /^(MISSING|NOT SET|FOUND|PARTIAL|HIGH|p=none)$/.test(part)
            ? "text-[#ff6b00]"
            : part.startsWith('"') || part === "yoursite.com" || part === "[WARN]"
              ? "text-[#ff9e45]"
              : part === "[OK]" || part === "[SCAN]" || /^\d/.test(part)
                ? "text-[#ededed]"
                : "text-[#a1a1a1]";
        return <span key={i} className={cls}>{part}</span>;
      })}
    </>
  );
});

export default function CodeBlock({
  title,
  code,
  highlighted = [],
  banner = false,
}: {
  title: string;
  code: string;
  /** 1-based line numbers rendered with the orange highlight wash. */
  highlighted?: number[];
  /** Show the ASCII VIGILA banner as the terminal login header
   *  (visual only — copy keeps the clean code). */
  banner?: boolean;
}) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [written, setWritten] = useState(0);
  const [replayKey, setReplayKey] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(false);
  const lines = code.split("\n");
  const done = written >= code.length;

  /* Code writing: type the code out once the block is in the viewport
   * (and again on tab change / replay while it stays in view). */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setWritten(code.length); return; }
    setWritten(0);
    let raf = 0;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      const duration = Math.min(3600, Math.max(1400, code.length * 8));
      const t0 = performance.now();
      let last = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (document.hidden || now - last < 33) return; // ~30fps cap
        last = now;
        const next = Math.min(code.length, Math.floor(((now - t0) / duration) * code.length));
        setWritten(next);
        if (next >= code.length) cancelAnimationFrame(raf);
      };
      raf = requestAnimationFrame(frame);
    };
    if (inViewRef.current) start();
    const el = rootRef.current;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { if (e.isIntersecting) { inViewRef.current = true; start(); } }),
      { threshold: 0.25 },
    );
    if (el) io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [code, replayKey]);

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

  const actionCls =
    "flex h-9 w-9 items-center justify-center rounded-[6px] text-[#a1a1a1] transition-colors hover:bg-white/5 hover:text-[#ededed]";
  const visible = code.slice(0, written).split("\n");

  return (
    <div ref={rootRef} className="overflow-hidden rounded-[6px] border border-white/10 bg-black">
      {/* Header: file title + actions */}
      <div className="flex items-center gap-2 border-b border-white/10 px-3 py-1.5 sm:px-4">
        <span className="flex min-w-0 items-center gap-2 text-[#a1a1a1]">
          <Icon d={ICONS.file} />
          <span className="font-mono2 truncate text-xs text-[#ededed]">{title}</span>
        </span>
        <span className="ml-auto flex shrink-0 items-center gap-0.5">
          <button type="button" onClick={() => setReplayKey((k) => k + 1)}
            aria-label={`Replay typing of ${title}`} className={actionCls}>
            <Icon d={ICONS.replay} />
          </button>
          <button type="button" onClick={() => setWrap((w) => !w)} aria-pressed={wrap}
            aria-label={wrap ? "Disable line wrapping" : "Wrap lines"}
            className={`${actionCls} ${wrap ? "text-[#ff6b00] hover:text-[#ff6b00]" : ""}`}>
            <Icon d={ICONS.wrap} />
          </button>
          <button type="button" onClick={copy} aria-label={copied ? "Copied" : `Copy ${title}`}
            className={`${actionCls} ${copied ? "text-[#ff6b00] hover:text-[#ff6b00]" : ""}`}>
            <Icon d={copied ? ICONS.check : ICONS.copy} />
          </button>
          <span aria-live="polite" className="sr-only">{copied ? "Copied" : ""}</span>
        </span>
      </div>

      {/* Content: line numbers, highlighted lines, typing cursor.
          Scrolls inside the block on mobile — never the page. */}
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={`${title} — example output`}>
        <span className="sr-only">{code}</span>
        {banner && (
          <div aria-hidden="true" className="ssh-screen border-b border-white/[0.07] px-4 py-3 sm:px-5">
            <CliBanner title="VIGILA AGENT — EXAMPLE OUTPUT" sub="45 CHECKS · INSTALLED FOR YOUR DOMAIN" />
          </div>
        )}
        <pre aria-hidden="true" className="font-mono2 py-3 text-[12.5px] leading-6 sm:text-[13px]"
          style={{ minHeight: `calc(${lines.length} * 1.5rem + 1.5rem)` }}>
          {lines.map((_, i) => {
            const text = visible[i];
            if (text === undefined) return null;
            const isLast = i === visible.length - 1;
            const hot = highlighted.includes(i + 1) && done;
            return (
              <div key={i} className={`flex ${hot ? "bg-[rgba(255,107,0,0.07)]" : ""}`}>
                <span className={`w-11 shrink-0 select-none pr-4 text-right sm:w-12 ${hot ? "text-[#ff6b00]" : "text-[#3a3a3a]"}`}>
                  {i + 1}
                </span>
                <code className={`pr-5 ${wrap ? "min-w-0 whitespace-pre-wrap break-all" : "whitespace-pre-wrap break-words sm:whitespace-pre"}`}>
                  <CodeTokens text={text} />
                  {isLast && !done && (
                    <span className="caret ml-0.5 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-[#ff6b00]" />
                  )}
                </code>
              </div>
            );
          })}
        </pre>
      </div>

      {/* Footer status line */}
      <div className="font-mono2 flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-white/10 px-3 py-2 text-[10.5px] tracking-[0.12em] text-[#666666] sm:px-4">
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full bg-[#ff6b00] ${done ? "" : "pulse-dot"}`} />
          {done ? "READY" : "WRITING…"}
        </span>
        <span>{lines.length} LINES</span>
        <span>UTF-8</span>
        <span className="ml-auto hidden sm:inline">EXAMPLE OUTPUT</span>
      </div>
    </div>
  );
}
