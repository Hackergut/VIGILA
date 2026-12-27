"use client";
import { useEffect, useState } from "react";
import { DE as DE1 } from "../lib/de-dict";
import { DE as DE2 } from "../lib/de-dict2";
import { DE as DE4 } from "../lib/de-dict4";
import { DE as DE5 } from "../lib/de-dict5";
const DE = { ...DE1, ...DE2, ...DE4, ...DE5 };

// EN/DE language layer: exact-string dictionary over rendered DOM text +
// attributes, MutationObserver for dynamic content (scan, chat, forms).
// Choice persists in localStorage; ?lang=de|en wins (Push.House landing).
const ATTRS = ["placeholder", "aria-label", "title", "alt"];
const PATTERNS = [
  [/^(\d+) passive checks$/, "$1 passive Prüfungen"],
  [/^(\d+) checks$/, "$1 Prüfungen"],
  [/^(\d+) findings$/, "$1 Befunde"],
  [/^(\d+) problems? found$/, "$1 Probleme gefunden"],
  [/^Score: (\d+)\/100$/, "Score: $1/100"],
  [/^from €([\d,]+)$/, "ab €$1"],
  [/^€([\d,]+) \/month$/, "€$1 /Monat"],
  [/^€([\d,]+)\/month$/, "€$1/Monat"],
  [/^(\d+)s ago · demo$/, "vor $1s · Demo"],
  [/^Up to (\d+) sites$/, "Bis zu $1 Websites"],
  [/^(\d+) site$/, "$1 Website"],
  [/^(\d+) problems? found\.$/, "$1 Probleme gefunden."],
  [/^● (\d+) OPEN$/, "● $1 OFFEN"],
  [/^UNLOCKED EXAMPLES? — (\d+) OF (\d+)$/, "FREIGESCHALTETE BEISPIELE — $1 VON $2"],
  [/^(\d+) more problems? locked\.$/, "$1 weitere Probleme gesperrt."],
  [/^(\d+) more findings? — evidence and fixes unlock on the call\.$/, "$1 weitere Befunde — Nachweise und Behebungen werden im Anruf freigeschaltet."],
  [/^(\d+) more findings? locked$/, "$1 weitere Befunde gesperrt"],
  [/^All (\d+) checks pass\.$/, "Alle $1 Prüfungen bestanden."],
  [/^Grade ([A-F]) · (.+)$/, "Note $1 · $2"],
  [/^(\d+) cookie\(s\) miss Secure, HttpOnly or SameSite flags, so they can leak or be read by injected scripts\.$/, "$1 Cookie(s) fehlen Secure-, HttpOnly- oder SameSite-Flags, sodass sie austreten oder von eingeschleusten Skripten gelesen werden können."],
  [/^Third-party tracking code detected \((.+)\)\. If it fires before consent, that is a direct ePrivacy\/GDPR exposure\.$/, "Tracking-Code von Drittanbietern erkannt ($1). Feuert er vor der Einwilligung, ist das ein direktes ePrivacy-/DSGVO-Risiko."],
  [/^(\d+) external script\(s\) run with full page access and no tamper check\.$/, "$1 externe(s) Skript(e) laufen mit vollem Seitenzugriff und ohne Manipulationsprüfung."],
  [/^(\d+) third-party script host\(s\) run on the homepage: (.+)\.$/, "$1 Drittanbieter-Skript-Host(s) laufen auf der Startseite: $2."],
  [/^(\d+) third-party script host\(s\) run on the homepage\.$/, "$1 Drittanbieter-Skript-Host(s) laufen auf der Startseite."],
  [/^Secret-like pattern\(s\) found in public HTML: (.+)\. Values redacted\.$/, "Geheimnis-ähnliche Muster im öffentlichen HTML gefunden: $1. Werte geschwärzt."],
  [/^http probe final: (.+)$/, "HTTP-Prüfung Ziel: $1"],
  [/^status (\d+)$/, "Status $1"],
  [/^\[(\d+)\/45\] checking (.+) …$/, "[$1/45] prüfe $2 …"],
  [/^\[SCAN\] analysing (.+) …$/, "[SCAN] analysiere $1 …"],
  [/^ · ~(\d+)s to your result$/, " · ~$1s bis zu Ihrem Ergebnis"],
  [/^Unlock my scan findings — (.+) \((\d+)\/100, (\d+) problems\)$/, "Meine Scan-Befunde freischalten — $1 ($2/100, $3 Probleme)"],
  [/^Scan results review — (.+) \((\d+)\/100, (\d+) problems\)$/, "Scan-Ergebnisse besprechen — $1 ($2/100, $3 Probleme)"],
  [/^Pricing — (.+)$/, "Preise — $1"],
  [/^\[BLOCKED\] Re-inject XSS — gate held, fix intact$/, "[BLOCKIERT] XSS erneut einschleusen — Schutz hielt, Behebung intakt"],
  [/^(\d+) problems · (\d+)\/(\d+) checks passing\.(.*)$/, "$1 Probleme · $2/$3 Prüfungen bestanden.$4"],
  [/^Dangerous HTTP methods enabled \((.+)\)$/, "Gefährliche HTTP-Methoden aktiviert ($1)"],
  [/^Write methods advertised \((.+)\)$/, "Schreibmethoden angekündigt ($1)"],
  [/^(\d+) third-party domains load on the homepage$/, "$1 Drittanbieter-Domains laden auf der Startseite"],
  [/^DMARC enforced \(p=(.+)\)$/, "DMARC durchgesetzt (p=$1)"],
  [/^(.+) — scan your site$/, "$1 — Website scannen"],
  [/^Link to (.+)$/, "Link zu $1"],
];

export function currentLang() {
  if (typeof window === "undefined") return "en";
  const q = new URLSearchParams(window.location.search).get("lang");
  if (q === "de" || q === "en") return q;
  try { return localStorage.getItem("vigila-lang") === "de" ? "de" : "en"; } catch { return "en"; }
}

function translateString(s) {
  const t = s.trim();
  if (!t) return s;
  if (DE[t]) return s.replace(t, DE[t]);
  const dyn = t.match(/^\[(\d+)\/45\] checking (.+) …$/) || t.match(/^\[SCAN\] analysing (.+) …$/);
  if (dyn) { const name = dyn[dyn.length-1]; const de = DE[name] || name;
    return s.replace(t, t.startsWith("[SCAN]") ? `[SCAN] analysiere ${de} …` : `[${dyn[1]}/45] prüfe ${de} …`); }
  for (const [re, rep] of PATTERNS) if (re.test(t)) return s.replace(t, t.replace(re, rep));
  return s;
}

export function LangToggle() {
  const [lang, setLang] = useState("en");
  useEffect(() => { setLang(currentLang()); }, []);
  const pick = (l) => {
    try { localStorage.setItem("vigila-lang", l); } catch {}
    const u = new URL(window.location.href);
    u.searchParams.set("lang", l);
    window.location.href = u.toString();
  };
  return (
    <span className="lang-toggle" role="group" aria-label="Language / Sprache">
      {["en", "de"].map((l) => (
        <button key={l} type="button" onClick={() => pick(l)} aria-pressed={lang === l}
          className={lang === l ? "lang-on" : ""}>{l.toUpperCase()}</button>
      ))}
    </span>
  );
}

export default function I18n() {
  useEffect(() => {
    // Home is the exact Space clone and carries its own EN/DE system
    // (space/i18n.ts); the legacy translator stays for secondary routes.
    if (window.location.pathname === "/") return;
    const lang = currentLang();
    try { localStorage.setItem("vigila-lang", lang); } catch {}
    document.documentElement.lang = lang;
    if (lang !== "de") return;
    if (DE[document.title]) document.title = DE[document.title];
    document.querySelectorAll('meta[name="description"],meta[property="og:title"],meta[property="og:description"],meta[name="twitter:title"],meta[name="twitter:description"]').forEach((m) => {
      const v = m.getAttribute("content");
      if (v && DE[v]) m.setAttribute("content", DE[v]);
    });
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    if (ogLocale) ogLocale.setAttribute("content", "de_DE");
    const seen = new WeakSet();
    const walk = (root) => {
      const tw = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
        acceptNode: (n) => {
          const p = n.parentElement;
          if (!p || ["SCRIPT", "STYLE"].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
          return n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT;
        },
      });
      const nodes = [];
      while (tw.nextNode()) nodes.push(tw.currentNode);
      for (const n of nodes) { const v = translateString(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; }
      root.querySelectorAll?.("*").forEach((el) => {
        for (const a of ATTRS) {
          const v = el.getAttribute?.(a);
          if (v) { const nv = translateString(v); if (nv !== v) el.setAttribute(a, nv); }
        }
      });
    };
    walk(document.body);
    let raf = 0;
    const mo = new MutationObserver(() => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => walk(document.body)); });
    mo.observe(document.body, { childList: true, subtree: true, characterData: true });
    return () => mo.disconnect();
  }, []);
  return null;
}
