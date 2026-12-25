"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AsciiBanner } from "./Terminal";

const CODE = `#!/usr/bin/env bash
# VIGILA Agent — GDPR specialist, passive checks, own sites only
set -e

vigila install yoursite.com
vigila gdpr yoursite.com
vigila headers yoursite.com
vigila dns yoursite.com

# [FAIL] Content-Security-Policy missing
# [FAIL] Trackers fire before consent
# score 52/100 · grade D · 8 problems
# Full findings unlock on the specialist call.`;
const LINES = CODE.split("\n");
const HIGHLIGHT = new Set([4, 5, 6, 7]);

function Icon({ d }) {
  return <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

export default function CodeBlock() {
  const ref = useRef(null);
  const [chars, setChars] = useState(0);
  const [writing, setWriting] = useState(false);
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const reduced = useMemo(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches, []);

  useEffect(() => {
    const el = ref.current; if (!el) return;
    if (reduced) { setChars(CODE.length); return; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setWriting(true); io.disconnect(); }
    }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, [reduced]);

  useEffect(() => {
    if (!writing || chars >= CODE.length) return;
    const t = setTimeout(() => setChars(c => Math.min(CODE.length, c + 3)), 18);
    return () => clearTimeout(t);
  }, [writing, chars]);

  const shown = CODE.slice(0, chars).split("\n");
  const done = chars >= CODE.length;

  async function copy() {
    try { await navigator.clipboard.writeText(CODE); setCopied(true); setTimeout(() => setCopied(false), 2000); } catch {}
  }

  return (
    <div className="cb" ref={ref} data-slot="code-block"><div className="cb-banner"><AsciiBanner size="sm" opacity={0.9} /><div><p>VIGILA AGENT — EXAMPLE OUTPUT</p><span>44 CLI CHECKS · MIT OPEN-CORE · AGENT FOR AUTHORIZED DOMAINS</span></div></div>
      <div className="cb-head">
        <span className="cb-title"><Icon d="m8 6-6 6 6 6M16 6l6 6-6 6" /> vigila.sh</span>
        <span className="cb-actions">
          <button type="button" aria-label="Wrap lines" aria-pressed={wrap} onClick={() => setWrap(v => !v)}><Icon d="M3 6h18M3 12h15a3 3 0 1 1 0 6h-4M3 18h7" /></button>
          <button type="button" aria-label={copied ? "Copied" : "Copy"} onClick={copy}>
            {copied ? <Icon d="M20 6 9 17l-5-5" /> : <Icon d="M9 9h11v11H9zM5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />}
          </button>
        </span>
      </div>
      <div className={"cb-body" + (wrap ? " wrap" : "")} tabIndex={0} aria-label="VIGILA Agent commands">
        <code>
          {LINES.map((line, i) => {
            const text = shown[i] ?? "";
            const isCurrent = !done && i === shown.length - 1;
            return (
              <span key={i} className={"cb-line" + (HIGHLIGHT.has(i) ? " hl" : "")}>
                <span className="cb-ln">{i + 1}</span>
                <span className={"cb-txt" + (line.startsWith("#") ? " dim" : line.startsWith("vigila") ? " cmd" : "")}>
                  {text || " "}{isCurrent && <span className="caret" />}
                </span>
              </span>
            );
          })}
        </code>
      </div>
      <div className="cb-foot">
        <span>{done ? "● READY" : "● WRITING…"}</span>
        <span>{LINES.length} LINES · UTF-8 · EXAMPLE OUTPUT</span><a href="#scanner">Free scan →</a>
      </div>
      <span aria-live="polite" className="sr">{copied ? "Copied" : ""}</span>
    </div>
  );
}
