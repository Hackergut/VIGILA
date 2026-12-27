import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from "motion/react";
import { AsciiHero } from "performative-ui";
import { siWordpress, siShopify, siWebflow, siFramer, siNextdotjs, siWix, siSquarespace, siV0, siRevolut, siGithub, siGitlab, siCisco, siBytedance, siRedhat, siKalilinux, siLinux, siUbuntu, siDebian, siArchlinux, siFedora, siFreebsd, siOpnsense, siPfsense, siGnome, siBitcoin, siEthereum, siSolana, siTether, siBinance, siCoinbase, siRipple, siCardano, siDogecoin, siChainlink, siRobinhood, siGoogle, siGooglechrome, siAndroid, siApple, siIos, siMacos, siCloudflare, siFortinet, siCitrix, siVmware, siSap, siTelegram, siWhatsapp, siSignal, siMeta, siFacebook, siInstagram, siX, siTiktok, siAnthropic, siNvidia, siIntel, siSamsung, siHuawei, siXiaomi, siPaypal, siVisa, siMastercard, siTorproject, siMozilla, siFirefoxbrowser, siDocker, siKubernetes, siJenkins, siZoom, siMongodb, siPostgresql, siElastic, siSplunk, siPaloaltonetworks, siSonicwall, siOkta, si1password, siLastpass, siBitwarden, siProton, siEuropeanunion, siBrave, siDuckduckgo, siDiscord, siReddit, siYoutube, siNetflix, siSony, siDell, siAsus, siRaspberrypi, siAtlassian, siConfluence, siJira, siAuth0, siStripe, siGnuprivacyguard } from "simple-icons";
import "performative-ui/styles.css";
import { api, type ApiResponse } from "./api";
import CircuitFlash from "./components/CircuitFlash";
import DocsEditorial from "./components/DocsEditorial";
import AgentTerminal from "./components/AgentTerminal";
import { AnsiLine, AsciiBanner, CliBanner, KaliCmdLine, KaliPrompt, NeofetchCard, TermCaret, TerminalHeader } from "./components/Terminal";
import GlyphBackground from "./components/GlyphBackground";
import GridRise from "./components/GridRise";
import { RiskSparkline, SecurityRadar } from "./components/SecurityCharts";
import LiquidAscii from "./components/LiquidAscii";
import LogoMarquee from "./components/LogoMarquee";
import { GERMAN_AD_PACK, initialLang, persistLang, startGermanTranslator, type Lang } from "./i18n";
const exposedImg = "/space-assets/exposed-site.webp";
const exposedImg640 = "/space-assets/exposed-site-640.webp";
const exposedImg1024 = "/space-assets/exposed-site-1024.webp";
const shieldImg = "/space-assets/shield-fix.webp";
const shieldImg640 = "/space-assets/shield-fix-640.webp";
const shieldImg1024 = "/space-assets/shield-fix-1024.webp";
const seniorTeamImg = "/space-assets/senior-team.webp";
const seniorTeamImg640 = "/space-assets/senior-team-640.webp";
const seniorTeamImg1024 = "/space-assets/senior-team-1024.webp";
const blogHackerImg = "/space-assets/blog-hacker.webp";
const blogHackerImg480 = "/space-assets/blog-hacker-480.webp";
const blogHackerImg800 = "/space-assets/blog-hacker-800.webp";
const blogCryptoImg = "/space-assets/blog-crypto.webp";
const blogCryptoImg480 = "/space-assets/blog-crypto-480.webp";
const blogCryptoImg800 = "/space-assets/blog-crypto-800.webp";
const blogOfficialImg = "/space-assets/blog-official.webp";
const blogOfficialImg480 = "/space-assets/blog-official-480.webp";
const blogOfficialImg800 = "/space-assets/blog-official-800.webp";
const blogRedhatImg = "/space-assets/blog-redhat.webp";
const blogRedhatImg480 = "/space-assets/blog-redhat-480.webp";
const blogRedhatImg800 = "/space-assets/blog-redhat-800.webp";
const blogRansomwareImg = "/space-assets/blog-ransomware.webp";
const blogRansomwareImg480 = "/space-assets/blog-ransomware-480.webp";
const blogRansomwareImg800 = "/space-assets/blog-ransomware-800.webp";
const blogPhishingImg = "/space-assets/blog-phishing.webp";
const blogPhishingImg480 = "/space-assets/blog-phishing-480.webp";
const blogPhishingImg800 = "/space-assets/blog-phishing-800.webp";
const blogAttackImg = "/space-assets/blog-attack.webp";
const blogAttackImg480 = "/space-assets/blog-attack-480.webp";
const blogAttackImg800 = "/space-assets/blog-attack-800.webp";
const vigilaLogo = "/space-assets/vigila-logo.png";
const vigilaLogo128 = "/space-assets/vigila-logo-128.png";
const vigilaLogo256 = "/space-assets/vigila-logo-256.png";
const vigilaFavicon = "/space-assets/vigila-favicon.png";
const vigilaOg = "/space-assets/vigila-og.jpg";

/* Vercel adaptation: the Space actionFields macro generated
 * { name, type, autoComplete } props per action field; the same
 * objects are declared literally here (identical rendered props,
 * explicit type/autoComplete at each usage still win). */
const FIELDS = {
  scanSite: {
    domain: { name: "domain", type: "text", autoComplete: "url" },
  },
  submitLead: {
    name: { name: "name", type: "text", autoComplete: "name" },
    email: { name: "email", type: "email", autoComplete: "email" },
    phone: { name: "phone", type: "tel", autoComplete: "tel" },
    website: { name: "website", type: "text", autoComplete: "url" },
    message: { name: "message", type: "text", autoComplete: "off" },
  },
  requestAgentInstall: {
    name: { name: "name", type: "text", autoComplete: "name" },
    email: { name: "email", type: "email", autoComplete: "email" },
    domain: { name: "domain", type: "text", autoComplete: "url" },
    stack: { name: "stack", type: "text", autoComplete: "off" },
  },
} as const;

/* Vercel adaptation: SafeAreaTopScrim was the Space host chrome
 * scrim; on the open web there is no host header to scrim, so it
 * renders nothing (safe-area padding stays via pt-safe/pb-safe). */
function SafeAreaTopScrim(_props: { backgroundColor?: string }) {
  return null;
}

/* Responsive image sets: every illustration ships a small variant for
 * phones/thumbnails and the full-size original for large/retina slots,
 * so the browser downloads only the pixels it will actually show.
 * width/height are the intrinsic size (no layout shift); `sizes` at
 * each usage states the real display width. */
const exposedImage = {
  src: exposedImg, width: 1600, height: 900,
  srcSet: `${exposedImg640} 640w, ${exposedImg1024} 1024w, ${exposedImg} 1600w`,
};
const shieldImage = {
  src: shieldImg, width: 1600, height: 900,
  srcSet: `${shieldImg640} 640w, ${shieldImg1024} 1024w, ${shieldImg} 1600w`,
};
const seniorTeamImage = {
  src: seniorTeamImg, width: 1600, height: 900,
  srcSet: `${seniorTeamImg640} 640w, ${seniorTeamImg1024} 1024w, ${seniorTeamImg} 1600w`,
};
const blogImage = (full: string, w480: string, w800: string) => ({
  src: full, width: 1280, height: 720,
  srcSet: `${w480} 480w, ${w800} 800w, ${full} 1280w`,
});
const logoImage = {
  src: vigilaLogo, width: 512, height: 449,
  srcSet: `${vigilaLogo128} 128w, ${vigilaLogo256} 256w, ${vigilaLogo} 512w`,
};
type Scan = ApiResponse<typeof api, "scanSite">;
type Finding = Scan["findings"][number];

/* ---------- inline icons ---------- */
function I({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
const P = {
  shield: "M12 22s8-3.6 8-10V5l-8-3-8 3v7c0 6.4 8 10 8 10z",
  scan: "M3 7V5a2 2 0 0 1 2-2h2M17 3h2a2 2 0 0 1 2 2v2M21 17v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2M3 12h18",
  alert: "M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0zM12 9v4M12 17h.01",
  check: "M20 6 9 17l-5-5",
  x: "M18 6 6 18M6 6l12 12",
  menu: "M4 7h16M4 12h16M4 17h16",
  chat: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z",
  send: "m22 2-7 20-4-9-9-4zM22 2 11 13",
  lock: "M5 11h14v10H5zM8 11V7a4 4 0 0 1 8 0v4",
  eye: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  cookie: "M12 2a10 10 0 1 0 10 10 4 4 0 0 1-5-5 4 4 0 0 1-5-5M8.5 8.5h.01M16 15.5h.01M12 12h.01M11 17h.01M7 14h.01",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M9 13h6M9 17h6",
  download: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3",
  copy: "M8 8h12v12H8zM4 4h12v12",
  arrow: "M5 12h14M13 6l6 6-6 6",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  scale: "M12 3v18M5 21h14M12 6l-5 0M12 6l5 0M7 6l-2.5 6a3.5 3.5 0 0 0 5 0L7 6zM17 6l-2.5 6a3.5 3.5 0 0 0 5 0L17 6z",
  bug: "M8 2v4M16 2v4M9 6h6a4 4 0 0 1 4 4v4a7 7 0 0 1-14 0v-4a4 4 0 0 1 4-4zM3 13h2M19 13h2M4 20l3-2M20 20l-3-2",
  key: "m21 2-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.78 7.78 5.5 5.5 0 0 1 7.78-7.78zm0 0L19 3.5m-3.5 3.5L18 9.5",
  wrench: "M14.7 6.3a4.5 4.5 0 0 0-6 6L3 18l3 3 5.7-5.7a4.5 4.5 0 0 0 6-6L14 13l-3-3 3.7-3.7z",
  spark: "M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M18.4 5.6l-2.1 2.1M7.7 16.3l-2.1 2.1",
  calendar: "M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM3 10h18M8 2v4M16 2v4",
  phone: "M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 2 .7 2.9a2 2 0 0 1-.4 2.1L8.1 10a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.9.6 2.9.7a2 2 0 0 1 1.6 2z",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  database: "M12 8c4.97 0 9-1.34 9-3s-4.03-3-9-3-9 1.34-9 3 4.03 3 9 3zM3 5v14c0 1.66 4.03 3 9 3s9-1.34 9-3V5M3 12c0 1.66 4.03 3 9 3s9-1.34 9-3",
  cpu: "M4 4h16v16H4zM9 9h6v6H9zM9 2v2M15 2v2M9 20v2M15 20v2M2 9h2M2 15h2M20 9h2M20 15h2",
  headset: "M4 13a8 8 0 0 1 16 0M4 13v3a2 2 0 0 0 2 2h1v-7H6a2 2 0 0 0-2 2zM20 13v3a2 2 0 0 1-2 2h-1v-7h1a2 2 0 0 1 2 2zM18 18v1a3 3 0 0 1-3 3h-3",
};

/** VIGILA logo: Sergut's exact orange wings, naked (no box/pill),
 *  static — no glitch, no variant. Nav and footer only. */
function BrandLogo({ variant = "nav" }: { variant?: "nav" | "footer" }) {
  const nav = variant === "nav";
  return (
    <span className="inline-flex items-center gap-2">
      <img {...logoImage} alt="" aria-hidden="true" sizes="40px" decoding="async"
        fetchPriority={nav ? "high" : "low"} loading={nav ? "eager" : "lazy"}
        className={`logo-img w-auto ${nav ? "h-7 sm:h-8" : "h-7"}`} />
      <span className={`font-display font-medium tracking-wide ${nav ? "text-lg sm:text-xl" : "leading-none"}`}>
        VIGILA
      </span>
    </span>
  );
}

/** EN | DE language choice — header, mobile menu and footer.
 * German translates the whole site (see i18n.ts); the choice is
 * remembered and shareable via ?lang=de. */
function LanguageSwitcher({ lang, busy, onChange, compact = false }: {
  lang: Lang; busy: boolean; onChange: (l: Lang) => void; compact?: boolean;
}) {
  const btn = (l: Lang, label: string, aria: string) => (
    <button key={l} type="button" onClick={() => onChange(l)} aria-label={aria}
      aria-pressed={lang === l}
      className={`flex items-center justify-center rounded-[9px] font-mono2 font-medium transition-colors ${compact ? "h-9 px-2.5 text-xs" : "h-10 px-3 text-[13px]"} ${lang === l ? "bg-[#ff6b00] text-black" : "text-[#a1a1a1] hover:text-white"}`}>
      {label}{l === "de" && busy ? <span aria-hidden="true" className="pulse-dot ml-1 h-1.5 w-1.5 rounded-full bg-black" /> : null}
    </button>
  );
  return (
    <div data-no-translate="" role="group" aria-label="Language / Sprache"
      className="flex shrink-0 items-center gap-0.5 rounded-[12px] border border-white/20 bg-black/60 p-0.5">
      {btn("en", "EN", "English")}
      {btn("de", "DE", "Deutsch")}
    </div>
  );
}

/* ---- Pages: landing sells the scan; every sector has its own page.
 * Hash routes: #/docs #/agent #/services #/pricing #/blog #/about
 * #/contact #/directory. Plain anchors (#gdpr, #fixes…) stay on the
 * landing; legacy section anchors map to their page. ---- */
const PAGES = [
  { id: "docs", label: "Docs", desc: "Quickstart, install, the 45 checks, severity, GDPR checklist." },
  { id: "agent", label: "Agent", desc: "Install the VIGILA Agent on your authorized domain." },
  { id: "services", label: "Services", desc: "Surfaces, coverage, findings and monitoring." },
  { id: "pricing", label: "Pricing", desc: "Audit & Fix, Shield, Guard and Sentinel — excl. VAT." },
  { id: "blog", label: "Blog", desc: "Hacker, crypto and cybersecurity news, from real sources." },
  { id: "about", label: "About", desc: "Senior team, trust and documented outcomes." },
  { id: "contact", label: "Contact", desc: "Request fixes or a free callback from a specialist." },
  { id: "directory", label: "Directory", desc: "Every VIGILA sector, on its own page." },
] as const;
type PageId = "landing" | (typeof PAGES)[number]["id"];
/* One canonical route per page: #/docs #/agent #/services
 * #/pricing #/blog #/about #/contact (+ #/directory). Every nav,
 * footer and CTA link uses these exact routes and labels; old
 * plain anchors redirect here so no link is ever dead. */
const NAV_LINKS = PAGES.filter((pg) => pg.id !== "directory").map((pg) => ({
  id: pg.id, label: pg.label, href: `#/${pg.id}`,
}));
const LEGACY_ANCHORS: Record<string, PageId> = {
  pricing: "pricing", blog: "blog", team: "about", trust: "about",
  agent: "agent", contact: "contact", docs: "docs", services: "services",
  directory: "directory", surfaces: "services", coverage: "services",
  findings: "services", results: "about", numbers: "about",
  benchmark: "about", audience: "about",
};
/* Old landing-section names redirect to the section that exists. */
const LANDING_ALIASES: Record<string, string> = {
  "deep-dive": "gdpr", fines: "gdpr", risk: "gdpr",
};
function pageFromHash(): PageId {
  if (typeof window === "undefined") return "landing";
  const h = window.location.hash.replace(/^#/, "").toLowerCase();
  if (h.startsWith("/")) {
    const name = h.split("/").filter(Boolean)[0] ?? "";
    return (PAGES.some((pg) => pg.id === name) ? name : "landing") as PageId;
  }
  return LEGACY_ANCHORS[h] ?? "landing";
}

/** Separate-page header: sector label, title, one-line desc, back to scan. */
function PageHead({ label, title, desc }: { label: string; title: string; desc: string }) {
  return (
    <section aria-label={`${label} page`} className="border-b border-white/[0.08] bg-[#000000]">
      <div className="shell pb-14 pt-36 sm:pt-40">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">VIGILA / {label.toUpperCase()}</p>
        <h1 className="font-display mt-5 text-[42px] leading-[1.02] tracking-[-0.03em] sm:text-6xl lg:text-7xl">{title}</h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">{desc}</p>
        <div className="mt-8 flex flex-wrap gap-2.5">
          <a href="#scanner" className="flex h-12 items-center gap-2 rounded-[12px] bg-[#ededed] px-6 text-base font-medium text-black transition-colors hover:bg-white">
            <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Free scan
          </a>
          <a href="#/directory" className="flex h-12 items-center rounded-[12px] border border-white/20 px-6 text-base font-medium text-[#ededed] transition-colors hover:border-[#ff6b00]/60 hover:bg-[#161616]">
            Directory
          </a>
        </div>
      </div>
    </section>
  );
}

const uiLocale = () =>
  typeof document !== "undefined" && document.documentElement.lang === "de" ? "de-DE" : "en-GB";
const eur = (n: number) =>
  new Intl.NumberFormat(uiLocale(), { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);

const sevStyle: Record<Finding["severity"], string> = {
  critical: "text-[#ff6b00] border-[#ff6b00]/40 bg-transparent",
  high: "text-[#a1a1a1] border-white/15 bg-white/[0.03]",
  medium: "text-[#a1a1a1] border-white/15 bg-white/[0.03]",
  low: "text-[#a1a1a1] border-white/15 bg-transparent",
  ok: "text-[#a1a1a1] border-white/15 bg-white/[0.03]",
};

/* ---------- motion / cryptography components ---------- */

const reducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Text that decrypts itself character by character when it appears. */
function DecryptText({ text, className = "" }: { text: string; className?: string }) {
  const [shown, setShown] = useState(text);
  const ref = useRef<HTMLSpanElement>(null);
  const timer = useRef<number | null>(null);
  const run = () => {
    if (reducedMotion()) { setShown(text); return; }
    if (timer.current) window.clearInterval(timer.current);
    const glyphs = "!<>-_\\/[]{}=+*^?#01ABCDEF";
    let frame = 0;
    const total = text.length * 2 + 6;
    timer.current = window.setInterval(() => {
      frame++;
      const solved = Math.floor((frame / total) * text.length);
      setShown(text.split("").map((c, i) =>
        i < solved || c === " " ? c : glyphs[Math.floor(Math.random() * glyphs.length)] ?? "#",
      ).join(""));
      if (frame >= total && timer.current) {
        window.clearInterval(timer.current);
        timer.current = null;
        setShown(text);
      }
    }, 26);
  };
  useEffect(() => {
    const el = ref.current;
    if (!el || reducedMotion()) return;
    let started = false;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting && !started) { started = true; run(); io.disconnect(); }
    }), { threshold: 0.15 });
    io.observe(el);
    return () => {
      io.disconnect();
      if (timer.current) window.clearInterval(timer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text]);
  return (
    <span ref={ref} className={className} role="img" aria-label={text}
      onMouseEnter={run} onClick={run}>
      <span aria-hidden="true">{shown}</span>
    </span>
  );
}

/** Framer Motion scroll reveal: once only, ease-out settle, reduced-motion safe. */
function Reveal({ children, delay = 0, className = "" }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px", amount: 0.08 }}
      transition={{ duration: 0.55, delay: delay / 1000, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Discreet reading-progress bar (useScroll + spring), fixed under the header. */
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 });
  return (
    <motion.div aria-hidden="true" style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-[#ff6b00]" />
  );
}


const b64 = (buf: ArrayBuffer) => {
  const bytes = new Uint8Array(buf);
  let bin = "";
  for (let i = 0; i < bytes.length; i += 0x8000) {
    bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(bin);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

/** Real AES-GCM encryption in the browser: type, encrypt, decrypt back. */
function CipherLab() {
  const [plain, setPlain] = useState("My customers' names, emails and card details");
  const [cipher, setCipher] = useState("");
  const [back, setBack] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const keyRef = useRef<CryptoKey | null>(null);
  const ivRef = useRef<Uint8Array | null>(null);

  const encrypt = async (text: string) => {
    if (!window.crypto?.subtle) { setError("WebCrypto is not available in this browser context."); return; }
    setBusy(true);
    setError("");
    try {
      if (!keyRef.current) {
        keyRef.current = await crypto.subtle.generateKey({ name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
      }
      const iv = crypto.getRandomValues(new Uint8Array(12));
      ivRef.current = iv;
      const data = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, keyRef.current, new TextEncoder().encode(text));
      setCipher(b64(data));
      setBack("");
    } catch {
      setError("Encryption failed in this browser. The explanation still stands: without it, data travels readable.");
    } finally {
      setBusy(false);
    }
  };

  const decrypt = async () => {
    if (!keyRef.current || !ivRef.current || !cipher) return;
    setBusy(true);
    try {
      const data = await crypto.subtle.decrypt({ name: "AES-GCM", iv: ivRef.current as BufferSource }, keyRef.current, unb64(cipher));
      setBack(new TextDecoder().decode(data));
    } catch {
      setError("Decryption failed — wrong key or tampered data. That refusal is exactly the protection.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void encrypt(plain); /* first demo run */ }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-5 sm:p-6">
      <p className="font-mono2 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.03] px-3 py-1 text-xs text-[#a1a1a1]">
        <I d={P.key} size={13} /> CIPHER LAB — REAL AES-256-GCM, IN YOUR BROWSER
      </p>
      <h3 className="font-display mt-4 text-2xl font-medium">Encryption, in 10 seconds</h3>
      <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
        This is what HTTPS does to data travelling between your visitors and your site. Without it, anyone on the network reads the plain text. Try it — nothing you type leaves this page.
      </p>
      <label htmlFor="cipher-plain" className="mb-1.5 mt-5 block text-sm font-medium text-[var(--dim)]">1 · Plain text (what an attacker reads without encryption)</label>
      <input id="cipher-plain" value={plain} maxLength={120} onChange={(e) => setPlain(e.target.value)}
        className="w-full rounded-[6px] border border-[var(--border)] bg-[#0a0a0a] px-4 py-3 text-base text-[var(--text)] outline-none focus:border-[#ff6b00]/60" />
      <button type="button" disabled={busy || !plain.trim()} onClick={() => void encrypt(plain)}
        className="mt-3 flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-2.5 font-display text-sm font-medium text-black disabled:opacity-60">
        <I d={P.lock} size={16} /> Encrypt it
      </button>
      <p className="mb-1.5 mt-5 text-sm font-medium text-[var(--dim)]">2 · Cipher text (what actually travels on the wire)</p>
      <p className="font-mono2 min-h-[64px] break-all rounded-[6px] border border-dashed border-white/15 bg-[#0a0a0a] px-4 py-3 text-xs leading-5 text-[#a1a1a1]" aria-live="polite">
        {cipher || "…"}
      </p>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <button type="button" disabled={busy || !cipher} onClick={() => void decrypt()}
          className="flex items-center gap-2 rounded-[6px] border border-white/15 px-5 py-2.5 font-display text-sm font-medium text-[#a1a1a1] disabled:opacity-60">
          <I d={P.key} size={16} /> Decrypt with the key
        </button>
        {back && <p className="text-sm" role="status"><span className="text-[#a1a1a1]">✓</span> Back to: “{back}”</p>}
      </div>
      {error && <p role="alert" className="mt-3 text-sm text-[#ededed]">{error}</p>}
      <p className="mt-4 text-xs leading-relaxed text-[var(--dim)]">
        Your free scan checks whether your site forces this protection everywhere (HTTPS + HSTS) — AI builders often leave it half-configured.
      </p>
    </div>
  );
}

/** Drag to compare: exposed site vs shielded site. */
function BeforeAfter() {
  const [pos, setPos] = useState(50);
  const ref = useRef<HTMLDivElement>(null);
  const drag = (clientX: number) => {
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    setPos(Math.max(2, Math.min(98, ((clientX - r.left) / r.width) * 100)));
  };
  return (
    <figure>
      <div ref={ref} className="relative aspect-[16/10] touch-none select-none overflow-hidden rounded-[6px] border border-[var(--border)]"
        onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture?.(e.pointerId); drag(e.clientX); }}
        onPointerMove={(e) => { if (e.buttons === 1) drag(e.clientX); }}>
        <img {...shieldImage} alt="Illustration of a website protected inside a glowing green shield dome, attacks shattering against it"
          sizes="(min-width: 1024px) 544px, calc(100vw - 40px)" loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-cover" draggable={false} />
        <img {...exposedImage} alt="Illustration of a website cracked open, data streaming out toward a hooded figure"
          sizes="(min-width: 1024px) 544px, calc(100vw - 40px)" loading="lazy" decoding="async"
          className="absolute inset-0 h-full w-full object-cover" draggable={false}
          style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }} />
        <div aria-hidden="true" className="absolute inset-y-0 z-[3] w-0.5 bg-[#ededed] " style={{ left: `${pos}%` }}>
          <span className="font-mono2 absolute top-1/2 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#ff6b00] bg-[#000000] text-xs font-medium text-[#a1a1a1]">↔</span>
        </div>
        <span className="font-mono2 absolute left-3 top-3 z-[3] rounded-full bg-white/[0.03] px-3 py-1 text-[11px] font-medium tracking-wider text-white">EXPOSED</span>
        <span className="font-mono2 absolute right-3 top-3 z-[3] rounded-full bg-[#ededed] px-3 py-1 text-[11px] font-medium tracking-wider text-black">SECURED BY VIGILA</span>
      </div>
      <label htmlFor="ba-slider" className="mt-4 block text-sm font-medium text-[var(--dim)]">
        Drag the line: the same site, before and after the fix
      </label>
      <input id="ba-slider" type="range" min={2} max={98} value={pos} onChange={(e) => setPos(Number(e.target.value))}
        className="ba-range mt-2 w-full" aria-label="Compare exposed and secured site" />
      <figcaption className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
        Left: missing headers, trackers firing before consent, data leaking to whoever is watching. Right: encrypted, consent-gated, monitored. The free scan tells you which side your site is on today.
      </figcaption>
    </figure>
  );
}

/** Monitoring radar with rotating sweep and threat blips. */
function Radar() {
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[280px] overflow-hidden rounded-full" role="img"
      aria-label="Radar illustration: continuous monitoring sweeping for new flaws">
      <div className="absolute inset-0 rounded-full border border-white/15 bg-[#0a0a0a]" />
      <div className="absolute inset-[18%] rounded-full border border-white/15" />
      <div className="absolute inset-[36%] rounded-full border border-white/15" />
      <div aria-hidden="true" className="absolute left-1/2 top-0 h-full w-px bg-white/[0.03]" />
      <div aria-hidden="true" className="absolute left-0 top-1/2 h-px w-full bg-white/[0.03]" />
      <div aria-hidden="true" className="radar-sweep absolute inset-0 rounded-full" />
      <span aria-hidden="true" className="radar-blip absolute left-[68%] top-[26%] h-2.5 w-2.5 rounded-full bg-[#ff6b00] " style={{ animationDelay: "0.7s" }} />
      <span aria-hidden="true" className="radar-blip absolute left-[30%] top-[64%] h-2.5 w-2.5 rounded-full bg-[#a1a1a1] shadow-[0_0_12px_rgba(161,161,161,0.9)]" style={{ animationDelay: "2.4s" }} />
      <span aria-hidden="true" className="radar-blip absolute left-[78%] top-[72%] h-2 w-2 rounded-full bg-[#ededed] " style={{ animationDelay: "3.6s" }} />
      <span className="absolute left-1/2 top-1/2 flex h-12 w-12 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#ededed] text-black">
        <I d={P.shield} size={24} />
      </span>
    </div>
  );
}

/* Senior specialists who analyse every issue class behind the big sanctions.
   Roles only — no invented names, credentials or track-record numbers. */
const TEAM_ROLES = [
  { icon: P.shield, role: "Lead Security Architect", senior: "Owns your case end to end", text: "Owns your case. Signs the final report.", saves: "Stops the one critical flaw everyone else walked past", tag: "GDPR Art. 32 · up to €10M / 2%" },
  { icon: P.bug, role: "Offensive Security Specialist", senior: "Thinks like the attacker", text: "Finds the breach path first, with your permission.", saves: "Finds the breach path before a criminal or a regulator does", tag: "Breach prevention · Art. 33–34 exposure" },
  { icon: P.scale, role: "Privacy & GDPR Counsel", senior: "Translates law into fixes", text: "Closes the consent gaps behind the top fine tier.", saves: "Closes the consent gaps behind the highest fine tier", tag: "GDPR Art. 5 & 7 · up to €20M / 4%" },
  { icon: P.lock, role: "Cryptography & Infrastructure Engineer", senior: "Encryption done properly", text: "TLS configuration, HSTS, security headers, cookie hardening, key and secret management, secure form and session design — the technical measures Article 32 literally requires.", saves: "Removes the 'inadequate security' finding at its root", tag: "GDPR Art. 32 · up to €10M / 2%" },
  { icon: P.spark, role: "AI & 2027 Compliance Analyst", senior: "Ahead of the deadlines", text: "Checks how your site uses AI — chatbots, recommendations, scoring — against AI Act transparency and high-risk duties, and connected-product obligations under the Cyber Resilience Act.", saves: "You arrive at December 2027 already compliant, not scrambling", tag: "AI Act €15M / 3% · CRA €15M / 2.5%" },
  { icon: P.bell, role: "Monitoring & Incident Lead", senior: "Watches after the fix", text: "Runs continuous checks on your sites, triages every alert by severity and leads the response if something does happen — including the 72-hour breach-notification clock.", saves: "A fast, documented response is what keeps fines down", tag: "GDPR Art. 33 · 72-hour notification" },
];

const TIMELINE = [
  {
    date: "Already in force",
    law: "GDPR",
    fine: "Up to €10M / 2% — and €20M / 4%",
    text: "Fines for weak security (Art. 32) reach €10 million or 2% of worldwide turnover; consent and data-rights breaches reach €20 million or 4%. This is enforceable today — no waiting for 2027.",
    source: "https://iswlegal.com/gdpr/articles/article-83",
    sourceLabel: "GDPR Article 83",
  },
  {
    date: "2 December 2027",
    law: "EU AI Act — high-risk systems",
    fine: "Up to €15M / 3% (banned practices: €35M / 7%)",
    text: "High-risk AI (hiring, credit, education): heavy duties from this date. Chatbot transparency already applies.",
    source: "https://evarnix.net/insights/blog/eu-ai-act-digital-omnibus-delay-high-risk-2027/",
    sourceLabel: "AI Act timeline",
  },
  {
    date: "11 December 2027",
    law: "EU Cyber Resilience Act",
    fine: "Up to €15M / 2.5%",
    text: "Connected products and software sold in the EU: security requirements for life, CE marking.",
    source: "https://crafordevices.com/deadlines/",
    sourceLabel: "CRA deadlines & fines",
  },
];

const PLANS = [
  { name: "Shield", price: 490, desc: "One site, watched continuously.", features: ["1 site, continuous monitoring", "Monthly scan report, in plain English", "Critical alerts the moment a flaw appears", "Fix guidance from a specialist"], cta: "Shield — book callback" },
  { name: "Guard", price: 990, desc: "Monitoring + fixes done for you.", features: ["Up to 3 sites, continuous monitoring", "Done-for-you fixes included", "GDPR and 2027 readiness covered", "Priority specialist callback", "Monthly senior review"], cta: "Guard — book callback", hot: true },
  { name: "Sentinel", price: 1990, desc: "Dedicated senior team.", features: ["Up to 10 sites / custom scope", "Dedicated senior team on your case", "Incident priority, first in queue", "Quarterly deep audit", "Board-ready report"], cta: "Sentinel — book callback" },
];

const FAQS = [
  { q: "What is VIGILA?", a: "A done-for-you cybersecurity and GDPR service for websites, especially AI-built ones. Free scan first; senior specialists fix and prove it." },
  { q: "What does the free website security scan check?", a: "45 passive checks: HTTPS, headers, cookies, trackers before consent, exposed secrets, forms, legal pages and DNS — including 8 GDPR-specialist checks that read your privacy policy in full (Art. 13 content, consent quality, transfers abroad, cookie inventory). For continuous cover, the VIGILA Agent is installed for your authorized domain — it is not a downloadable file — and intercepts every flaw into a prioritized fix queue. The free scan itself installs nothing and takes ~30 seconds." },
  { q: "What GDPR fines can a website face?", a: "Up to €10M or 2% of worldwide turnover for weak security (Art. 32); €20M or 4% for consent and data-rights breaches (Art. 83). In force today." },
  { q: "What problems do AI-built websites usually have?", a: "Trackers before consent, missing headers, API keys in frontend code, insecure cookies, missing legal pages. We find and remove each one." },
  { q: "How much does VIGILA cost?", a: "Scan free. Full Audit & Fix from €2,490 one-time; Shield €490, Guard €990, Sentinel €1,990 per month, excl. VAT. Scope confirmed on a free callback." },
  { q: "Do you guarantee no fines or breaches?", a: "No. We find, fix and document the gaps behind the biggest sanctions — the diligence that keeps fines small." },
];

/** Main FAQ — Zro "Questions" pattern in Vercel stroke theme. One open, first open. */
function FaqSection() {
  const [open, setOpen] = useState(0);
  return (
    <section id="faq" aria-label="Frequently asked questions" className="bg-[#000000]">
      <div className="shell section-pad grid gap-12 lg:grid-cols-12 lg:gap-20">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <p className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#ff6b00]">VIGILA FAQ</p>
            <h2 className="font-display mt-4 text-[32px] leading-[1.08] tracking-[-0.028em] lg:text-[52px]">Questions, answered.</h2>
            <div className="mt-8 flex flex-wrap items-center gap-5">
              <a href="#scanner" className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
                Start free scan <I d={P.arrow} size={16} />
              </a>
              <a href="#/pricing" className="font-medium text-[#ededed] underline-offset-4 hover:text-[#ff6b00] hover:underline">
                View pricing →
              </a>
            </div>
          </div>
        </div>
        <div className="lg:col-span-7">
          <dl className="border-y border-white/[0.08]">
            {FAQS.map((f, i) => {
              const isOpen = open === i;
              return (
                <div key={f.q} className={i > 0 ? "border-t border-white/[0.08]" : ""}>
                  <dt>
                    <button type="button" aria-expanded={isOpen} aria-controls={`faq-panel-${i}`}
                      onClick={() => setOpen(isOpen ? -1 : i)}
                      className="group grid w-full grid-cols-[36px_1fr_20px] items-baseline gap-2 py-[21.6px] text-left">
                      <span className={`font-mono2 text-[11.2px] tracking-[0.14em] ${isOpen ? "text-[#ff6b00]" : "text-[#666666]"}`}>
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-[17px] font-medium leading-snug">{f.q}</span>
                      <span aria-hidden="true" className={`justify-self-end text-[#a1a1a1] transition-transform duration-500 [transition-timing-function:cubic-bezier(.16,1,.3,1)] group-hover:text-[#ff6b00] ${isOpen ? "rotate-45" : ""}`}>
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"><path d="M12 5v14M5 12h14" /></svg>
                      </span>
                    </button>
                  </dt>
                  <dd id={`faq-panel-${i}`} role="region" aria-label={f.q}
                    className="grid transition-[grid-template-rows,opacity] duration-500 [transition-timing-function:cubic-bezier(.16,1,.3,1)]"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr", opacity: isOpen ? 1 : 0 }}>
                    <div className="overflow-hidden">
                      <p className="max-w-[640px] pb-[21.6px] pl-16 pr-2 text-[15px] leading-[1.65] text-[var(--dim)]">{f.a}</p>
                    </div>
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </div>
    </section>
  );
}

const LEGAL: Record<string, { title: string; body: ReactNode }> = {
  privacy: {
    title: "Privacy Policy",
    body: (
      <>
        <p>This page collects only the data you voluntarily enter in its forms (name, email, optional phone, website and message) to answer your request and, only with your separate consent, to send you commercial communications.</p>
        <p>Domains entered in the scanner are checked passively and the result (domain, score, findings) is stored to provide your report and improve the service.</p>
        <p>You may at any time request access, rectification, erasure and restriction of your data, and object to marketing, by writing to us through the contact form or the support chat on this page. Your data is never sold to third parties.</p>
      </>
    ),
  },
  terms: {
    title: "Terms of Service",
    body: (
      <>
        <p>VIGILA provides passive technical checks on public websites, full-site security audits, done-for-you remediation and continuous monitoring of security configuration and externally detectable trackers.</p>
        <p>The free scanner is not a penetration test, does not attempt exploits, and is not legal advice or a GDPR compliance certification. Scores are technical indicators based on the checks listed in the report.</p>
        <p>Paid plans and fix services are activated after our team confirms your request; prices exclude VAT. You can cancel monitoring at any time with effect from the following period.</p>
      </>
    ),
  },
  cookie: {
    title: "Cookie Policy",
    body: (
      <>
        <p>This page uses only technical cookies and local storage, needed to remember your choices (such as cookie consent) and to make forms and chat work.</p>
        <p>We do not activate profiling cookies or third-party trackers before your consent. You can change your choice at any time by clearing this site's data in your browser: the banner will reappear on your next visit.</p>
      </>
    ),
  },
  licenses: {
    title: "Licenses",
    body: (
      <>
        <p>The interface and content of this page belong to the operator of the VIGILA service unless otherwise stated.</p>
        <p>Type: OpenMono, used under the SIL Open Font License 1.1 (self-hosted; copyright Renzhi Li / Belleve Invis, Ahmed Hatem and Anomaly).</p>
        <p>Regulatory references: Regulation (EU) 2016/679 (GDPR), Regulation (EU) 2024/1689 (AI Act) and Regulation (EU) 2024/2847 (Cyber Resilience Act), official texts on EUR-Lex.</p>
      </>
    ),
  },
};


/* ---------- Palisade layout × Caveman style components (original, VIGILA) ---------- */

/** Headline whose letters ink in one by one, word by word (Builder reference pattern). */
function InkHeadline({ segments }: { segments: Array<{ text: string; cls?: string; glitch?: boolean }> }) {
  let idx = 0;
  return (
    <>
      <span className="sr-only">{segments.map((s) => s.text).join("")}</span>
      <span aria-hidden="true">
        {segments.map((seg, si) => (
          <span key={si} className={seg.cls}>
            {seg.text.split(" ").map((word, wi, words) => (
              <span key={wi} className={`inline-block whitespace-nowrap${seg.glitch ? " glitch-word glitch-flaw" : ""}`}
                data-text={seg.glitch ? word : undefined}>
                {word.split("").map((ch, ci) => {
                  const delay = 0.06 + idx++ * 0.014;
                  return (
                    <span key={ci} className="ink-letter" style={{ animationDelay: `${delay}s` }}>{ch}</span>
                  );
                })}
                {wi < words.length - 1 ? "\u00A0" : ""}
              </span>
            ))}
          </span>
        ))}
      </span>
    </>
  );
}

/** Original animated isometric floor scene: conveyor, colour blocks, gates, packets.
    Adapted from the Builder canvas reference — drawn from scratch, no external assets. */
function IsoScene() {
  const cube = (x: number, y: number, s: number, top: string, left: string, right: string, delay = "0s") => (
    <g key={`${x}-${y}`} className="iso-bob" style={{ animationDelay: delay }}>
      <polygon points={`${x},${y - s} ${x + s},${y - s / 2} ${x},${y} ${x - s},${y - s / 2}`} fill={top} />
      <polygon points={`${x - s},${y - s / 2} ${x},${y} ${x},${y + s} ${x - s},${y + s / 2}`} fill={left} />
      <polygon points={`${x + s},${y - s / 2} ${x},${y} ${x},${y + s} ${x + s},${y + s / 2}`} fill={right} />
    </g>
  );
  const floorLines = Array.from({ length: 13 }, (_, i) => i);
  return (
    <svg viewBox="0 0 1440 760" preserveAspectRatio="xMidYMax slice" aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full translate-y-[16%] opacity-45 [mask-image:linear-gradient(180deg,transparent_38%,black_78%)]">
      {/* perspective floor grid */}
      {floorLines.map((i) => (
        <line key={`v${i}`} x1={720 + (i - 6) * 90} y1={430} x2={720 + (i - 6) * 260} y2={760} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
      ))}
      {[470, 520, 580, 655, 745].map((y) => (
        <line key={`h${y}`} x1={0} y1={y} x2={1440} y2={y} stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
      ))}
      {/* conveyor belt, diagonal */}
      <polygon points="120,640 1180,430 1330,478 270,700" fill="#0a0a0a" stroke="rgba(255,255,255,0.14)" />
      <polygon points="120,640 1180,430 1180,452 120,662" fill="#0a0a0a" />
      {Array.from({ length: 9 }, (_, i) => (
        <line key={`belt${i}`} x1={220 + i * 118} y1={622 - i * 23} x2={330 + i * 118} y2={652 - i * 23} stroke="rgba(255,255,255,0.10)" strokeWidth="1.5" />
      ))}
      {/* packet trails */}
      <path d="M180 628 L1160 434" fill="none" stroke="#ff6b00" strokeWidth="1.5" className="packet-line" opacity="0.55" />
      <path d="M240 668 L1240 472" fill="none" stroke="#a1a1a1" strokeWidth="1.5" className="packet-line" opacity="0.4" />
      {/* scanner gates */}
      <g opacity="0.95">
        <polygon points="330,470 372,492 372,600 330,578" fill="#a1a1a1" />
        <polygon points="430,448 472,470 472,578 430,556" fill="#666666" />
        <polygon points="330,470 430,448 472,470 372,492" fill="#ededed" />
        <polygon points="352,486 450,466 450,478 352,498" fill="#000000" opacity="0.55" />
      </g>
      <g opacity="0.95">
        <polygon points="1010,392 1046,410 1046,505 1010,487" fill="#a1a1a1" />
        <polygon points="1096,374 1132,392 1132,487 1096,469" fill="#888888" />
        <polygon points="1010,392 1096,374 1132,392 1046,410" fill="#ededed" />
      </g>
      {/* colour blocks riding the belt */}
      {cube(250, 612, 34, "#ededed", "#a1a1a1", "#666666", "0s")}
      {cube(520, 560, 26, "#a1a1a1", "#a1a1a1", "#3a3a3a", "0.7s")}
      {cube(650, 534, 24, "#a1a1a1", "#a1a1a1", "#3a3a3a", "1.3s")}
      {cube(790, 506, 26, "#888888", "#a1a1a1", "#262626", "0.4s")}
      {cube(920, 480, 22, "#ededed", "#a1a1a1", "#888888", "1s")}
      {cube(1180, 428, 28, "#a1a1a1", "#a1a1a1", "#3a3a3a", "1.6s")}
      {cube(1268, 452, 24, "#a1a1a1", "#a1a1a1", "#3a3a3a", "0.2s")}
      {cube(1268, 404, 24, "#888888", "#a1a1a1", "#262626", "0.9s")}
      {/* shield node at belt end */}
      <g className="iso-bob" style={{ animationDelay: "0.5s" }}>
        <circle cx="720" cy="452" r="26" fill="#0a0a0a" stroke="#ff6b00" strokeWidth="1.5" />
        <path d="M720 436 l12 5 v9 c0 8 -5 13 -12 16 c-7 -3 -12 -8 -12 -16 v-9 z" fill="none" stroke="#ff6b00" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M714 452 l4 4 l8 -8" fill="none" stroke="#ededed" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      {/* pixel sparks */}
      {[[180, 520], [300, 430], [560, 470], [860, 410], [1150, 350], [1330, 560], [90, 700]].map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="7" height="7" fill={["#ededed", "#666666", "#3a3a3a", "#a1a1a1", "#262626"][i % 5]} opacity="0.8" />
      ))}
    </svg>
  );
}

/** Coverage: original SVG scan map + chips, Vercel stroke theme. */
type SurfaceKey = "overview" | "internet" | "site" | "headers" | "forms" | "trackers" | "cookies" | "api" | "legal" | "monitoring" | "reports" | "data";

const SURFACE_DETAIL: Record<SurfaceKey, { cat: string; title: string; sev: string; hot?: boolean; finding: string; fix: string; ref: string }> = {
  overview: { cat: "OVERVIEW", title: "8 findings · 3 critical", sev: "EXAMPLE", hot: true, finding: "This example map shows how a typical AI-built site looks in the VIGILA console: every entry point, every data path, every flaw ranked by real risk. Your free scan draws the same map for your real domain.", fix: "Free scan above — it takes under a minute and needs no account.", ref: "GDPR Art. 32 — security of processing" },
  internet: { cat: "ENTRY POINT", title: "Internet — every visitor, every bot", sev: "EXPOSED", finding: "Automated scanners probe new sites within hours of going live, testing login forms, headers and known flaws around the clock.", fix: "Harden the surface they meet first: HTTPS everywhere, strict headers, no version disclosure.", ref: "GDPR Art. 32 — appropriate technical measures" },
  site: { cat: "YOUR SITE", title: "yoursite.com — headers & TLS", sev: "HIGH", hot: true, finding: "No Content-Security-Policy: if an attacker injects a script (XSS), nothing stops it running in your visitors' browsers.", fix: "Ship a restrictive CSP from default-src 'self', plus HSTS, X-Frame-Options and nosniff.", ref: "GDPR Art. 32 — integrity and confidentiality" },
  headers: { cat: "HEADERS", title: "Security headers missing", sev: "HIGH", hot: true, finding: "CSP, HSTS and clickjacking protection are absent — the most common gap in AI-built sites, and the easiest for attackers to exploit.", fix: "Our senior team applies the full header set and re-scans to prove it.", ref: "GDPR Art. 32 — appropriate technical measures" },
  forms: { cat: "FORMS", title: "Form submits over plain HTTP", sev: "CRITICAL", hot: true, finding: "The contact form posts to an http:// address: names, emails and messages travel in plain text anyone on the network can read.", fix: "Point every form to an HTTPS endpoint and add autocomplete hints so password managers work.", ref: "GDPR Art. 32 — security of processing" },
  trackers: { cat: "TRACKERS", title: "Pixel fires before consent", sev: "CRITICAL", hot: true, finding: "Analytics and ad pixels send visitor data to third parties on page load, before anyone can accept or refuse. One of the most fined violations in the EU.", fix: "Block every tracker until explicit consent, with reject as easy as accept.", ref: "GDPR Art. 5 & 7 — prior consent" },
  cookies: { cat: "COOKIES", title: "Session cookie unprotected", sev: "HIGH", hot: true, finding: "Session cookies lack Secure, HttpOnly or SameSite: they can be stolen by injected scripts or abused by other sites (CSRF).", fix: "Set Secure, HttpOnly and SameSite=Lax on every session cookie.", ref: "GDPR Art. 32 — security of processing" },
  api: { cat: "API", title: "API answers without protection", sev: "MEDIUM", finding: "The site's API endpoints return data with no security headers and verbose error messages that reveal how the backend is built.", fix: "Add the same header set to API responses and return generic errors to visitors.", ref: "GDPR Art. 25 — privacy by design" },
  legal: { cat: "LEGAL", title: "Privacy policy not linked", sev: "HIGH", hot: true, finding: "No privacy link on the homepage: visitors cannot tell who processes their data or why. AI builders routinely forget legal pages.", fix: "Publish a complete policy — controller, purposes, rights — linked from every page.", ref: "GDPR Art. 13–14 — information to data subjects" },
  monitoring: { cat: "MONITORING", title: "Nobody watching for drift", sev: "MEDIUM", finding: "Every plugin update, new pixel or AI edit can reopen a closed flaw. Without monitoring, you find out from a complaint, not an alert.", fix: "Continuous re-scans alert you the day something regresses — before the regulator does.", ref: "GDPR Art. 32 — regular testing and evaluation" },
  reports: { cat: "REPORTS", title: "Proof, before and after", sev: "READY", finding: "Every fix ships with a before/after report: score, findings closed, GDPR article behind each one — evidence you can show a regulator or a client.", fix: "Keep the report with your records; it is your accountability file.", ref: "GDPR Art. 5(2) — accountability" },
  data: { cat: "YOUR DATA", title: "Names, emails, payments", sev: "AT RISK", hot: true, finding: "Every path on this map ends at the same place: your customers' personal data. Each open flaw above is a different door into it.", fix: "Close the doors in severity order — criticals first — then monitor so they stay closed.", ref: "GDPR Art. 32 — confidentiality of processing" },
};

const SURFACE_SIDEBAR: Array<[SurfaceKey, string]> = [
  ["overview", "Overview"], ["headers", "Headers"], ["cookies", "Cookies"], ["trackers", "Trackers"],
  ["forms", "Forms"], ["legal", "Legal"], ["monitoring", "Monitoring"], ["reports", "Reports"],
];

function AttackSurfaceSection() {
  const [sel, setSel] = useState<SurfaceKey>("overview");
  const d = SURFACE_DETAIL[sel];
  const nodeBtn = (key: SurfaceKey, label: string, sub: string, badge?: string, wide = false) => (
    <button key={key} type="button" onClick={() => setSel(key)} aria-pressed={sel === key}
      aria-label={`${label} node — show finding detail`}
      className={`relative z-10 shrink-0 rounded-[6px] border bg-[#0a0a0a] px-1.5 py-2.5 text-center transition-colors sm:w-[128px] sm:px-3 ${wide ? "w-[122px]" : "w-[72px]"} ${sel === key ? "border-[#ff6b00]" : "border-white/15 hover:border-white/40"}`}>
      {badge && <span className="font-mono2 absolute -right-1.5 -top-2 border border-[#ff6b00]/70 bg-black px-1 text-[10px] leading-4 text-[#ff6b00]">{badge}</span>}
      <span className="font-mono2 block truncate text-[11px] text-[#ededed] sm:text-[13px]">{label}</span>
      <span className="font-mono2 mt-0.5 hidden truncate text-[10px] text-[#666666] sm:block">{sub}</span>
    </button>
  );
  return (
    <section id="attack-surface" aria-label="Your attack surface, mapped" className="border-b border-[rgba(255,255,255,0.1)] bg-[#0a0a0a]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">VIGILA / CONSOLE</p>
        <h2 className="font-display mt-4 text-[36px] leading-[1.1] tracking-[-0.02em]">Attack surface.</h2>
        <p className="mt-5 max-w-[640px] leading-relaxed text-[var(--dim)]">
          One console view of everything an attacker — or a regulator — can reach: entry points,
          forms, trackers, cookies and the data behind them. Tap any node to see the finding and the fix.
        </p>

        <div className="mt-10 overflow-hidden rounded-[12px] border border-white/10 bg-black">
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-4 py-2.5">
            <span className="font-mono2 flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#a1a1a1]">
              <span aria-hidden="true" className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#ff6b00]" />
              VIGILA — CONSOLE
            </span>
            <span className="font-mono2 border border-white/20 px-2 py-0.5 text-[10px] tracking-[0.14em] text-[#ededed]">EXAMPLE MAP</span>
          </div>

          <div className="grid lg:grid-cols-[176px_minmax(0,1fr)_300px]">
            {/* Sidebar — horizontal tabs on mobile */}
            <nav aria-label="Console sections" className="flex flex-wrap gap-1 border-b border-white/10 p-3 lg:flex-col lg:flex-nowrap lg:border-b-0 lg:border-r lg:p-4">
              {SURFACE_SIDEBAR.map(([key, label]) => (
                <button key={key} type="button" onClick={() => setSel(key)} aria-pressed={sel === key}
                  className={`font-mono2 rounded-[6px] border px-3 py-2 text-left text-[12px] transition-colors lg:w-full ${sel === key ? "border-[#ff6b00]/70 text-[#ededed]" : "border-transparent text-[#a1a1a1] hover:border-white/15 hover:text-[#ededed]"}`}>
                  {label}
                </button>
              ))}
              <p className="font-mono2 mt-2 hidden px-3 text-[10px] leading-relaxed text-[#555555] lg:block">
                Example data.<br />Your scan draws<br />your real map.
              </p>
            </nav>

            {/* Map */}
            <div className="relative min-w-0 px-3 py-6 sm:px-6">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
                <path d="M38 11 H47" fill="none" stroke="#555555" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M50 17 C50 30 13 30 13 43" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M50 17 C50 30 38 30 38 43" fill="none" stroke="#ff6b00" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M50 17 C50 30 63 30 63 43" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M50 17 C50 30 88 30 88 43" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M13 57 C13 72 42 72 46 83" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M38 57 C38 72 47 72 48 83" fill="none" stroke="#ff6b00" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M63 57 C63 72 53 72 52 83" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
                <path d="M88 57 C88 72 58 72 54 83" fill="none" stroke="#3a3a3a" strokeWidth="0.45" className="packet-line" style={{ strokeDasharray: "2.5 1.8" }} />
              </svg>
              <div className="relative flex h-[340px] flex-col justify-between sm:h-[380px]">
                <div className="flex items-start justify-center gap-6 sm:gap-14">
                  {nodeBtn("internet", "Internet", "every visitor", undefined, true)}
                  {nodeBtn("site", "yoursite.com", "headers · TLS", "3", true)}
                </div>
                <div className="flex items-start justify-between">
                  {nodeBtn("forms", "Forms", "login · contact", "1")}
                  {nodeBtn("trackers", "Trackers", "before consent", "2")}
                  {nodeBtn("cookies", "Cookies", "session flags", "1")}
                  {nodeBtn("api", "API", "endpoints", "1")}
                </div>
                <div className="flex items-start justify-center">
                  {nodeBtn("data", "Your data", "names · emails", undefined, true)}
                </div>
              </div>
            </div>

            {/* Detail */}
            <aside aria-live="polite" aria-label="Finding detail" className="border-t border-white/10 p-5 lg:border-l lg:border-t-0">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono2 text-[10px] tracking-[0.18em] text-[#666666]">{d.cat}</span>
                <span className={`font-mono2 border px-2 py-0.5 text-[10px] tracking-[0.14em] ${d.hot ? "border-[#ff6b00]/70 text-[#ff6b00]" : "border-white/20 text-[#a1a1a1]"}`}>{d.sev}</span>
              </div>
              <h3 className="font-display mt-3 text-lg leading-snug">{d.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">{d.finding}</p>
              <p className="font-mono2 mt-4 text-[10px] tracking-[0.18em] text-[#666666]">THE FIX</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[#ededed]">{d.fix}</p>
              <p className="font-mono2 mt-4 border-t border-white/10 pt-3 text-[11px] text-[#666666]">{d.ref}</p>
              <a href="#scanner" className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">
                Map my real site — free scan <span aria-hidden="true">→</span>
              </a>
            </aside>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Stacks we check — not clients. Logo paths are the official brand
   marks from simple-icons, rendered naked in monochrome white/grey.
   Lovable and Bolt have no simple-icons mark, so they use faithful
   text wordmarks (Bolt with its lightning glyph); Custom code is a
   category, shown with a code-brackets glyph. */
type StackTile = { name: string; cat: string; path?: string; wordmark?: "lovable" | "bolt" | "code" };
const STACKS: StackTile[] = [
  { name: "WordPress", cat: "CMS", path: siWordpress.path },
  { name: "Shopify", cat: "Commerce", path: siShopify.path },
  { name: "Webflow", cat: "No-code", path: siWebflow.path },
  { name: "Framer", cat: "No-code", path: siFramer.path },
  { name: "Next.js", cat: "Framework", path: siNextdotjs.path },
  { name: "Wix", cat: "AI builder", path: siWix.path },
  { name: "Squarespace", cat: "AI builder", path: siSquarespace.path },
  { name: "Lovable", cat: "AI builder", wordmark: "lovable" },
  { name: "v0", cat: "AI builder", path: siV0.path },
  { name: "Bolt", cat: "AI builder", wordmark: "bolt" },
  { name: "GitHub", cat: "Integration", path: siGithub.path },
  { name: "GitLab", cat: "Integration", path: siGitlab.path },
  { name: "Custom code", cat: "Custom", wordmark: "code" },
];

function StackLogo({ stack }: { stack: StackTile }) {
  const cls = "text-[#8a8a8a] transition-colors duration-300 group-hover/tile:text-white group-focus-visible/tile:text-white motion-reduce:transition-none";
  if (stack.path) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" className={`h-8 w-8 shrink-0 fill-current ${cls}`}>
        <path d={stack.path} />
      </svg>
    );
  }
  if (stack.wordmark === "bolt") {
    return (
      <span aria-hidden="true" className={`flex h-8 items-center gap-1.5 ${cls}`}>
        <svg viewBox="0 0 24 24" className="h-7 w-7 fill-current"><path d="M13 2 4.5 13.5H11L9.5 22 19 10h-6.5L13 2z" /></svg>
        <span className="font-display text-[22px] font-semibold lowercase leading-none tracking-tight">bolt</span>
      </span>
    );
  }
  if (stack.wordmark === "code") {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={`h-8 w-8 shrink-0 ${cls}`}>
        <path d="m8 6-6 6 6 6M16 6l6 6-6 6" />
      </svg>
    );
  }
  return (
    <span aria-hidden="true" className={`flex h-8 items-center font-display text-[21px] font-semibold leading-none tracking-tight ${cls}`}>
      Lovable
    </span>
  );
}

/** Stack tile with canvas radial-mask hover: a dot field is revealed
 *  inside a radial falloff around the pointer (VIGILA orange core,
 *  grey edge), the logo rises, and the category becomes an orange
 *  pill. Focus draws the mask centred; reduced motion skips canvas. */
function StackTileLink({ stack }: { stack: StackTile }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawMask = (px: number, py: number) => {
    const canvas = canvasRef.current;
    if (!canvas || reducedMotion()) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(rect.width * dpr)) {
      canvas.width = Math.round(rect.width * dpr);
      canvas.height = Math.round(rect.height * dpr);
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, rect.width, rect.height);
    const R = 96;
    const wash = ctx.createRadialGradient(px, py, 0, px, py, R);
    wash.addColorStop(0, "rgba(255,107,0,0.16)");
    wash.addColorStop(0.55, "rgba(255,107,0,0.05)");
    wash.addColorStop(1, "rgba(255,107,0,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, rect.width, rect.height);
    const step = 13;
    for (let y = step / 2; y < rect.height; y += step) {
      for (let x = step / 2; x < rect.width; x += step) {
        const d = Math.hypot(x - px, y - py);
        if (d > R) continue;
        const t = 1 - d / R;
        const a = t * t * 0.9;
        ctx.beginPath();
        ctx.arc(x, y, 0.7 + t * 1.1, 0, Math.PI * 2);
        ctx.fillStyle = t > 0.45 ? `rgba(255,107,0,${a})` : `rgba(161,161,161,${a * 0.55})`;
        ctx.fill();
      }
    }
  };
  const clearMask = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (canvas && ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
  };
  return (
    <a
      href="#scanner"
      aria-label={`Free scan — VIGILA checks ${stack.cat === "Integration" ? "integrations with" : "sites built with"} ${stack.name}`}
      className="group/tile relative flex min-h-[132px] flex-col items-center justify-center gap-3 overflow-hidden bg-black px-4 py-6"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        drawMask(e.clientX - rect.left, e.clientY - rect.top);
      }}
      onPointerLeave={clearMask}
      onFocus={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        drawMask(rect.width / 2, rect.height / 2);
      }}
      onBlur={clearMask}
    >
      <canvas ref={canvasRef} aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-0 transition-opacity duration-300 group-hover/tile:opacity-100 group-focus-visible/tile:opacity-100 motion-reduce:hidden" />
      <span className="relative flex h-10 items-center transition-transform duration-300 ease-out group-hover/tile:-translate-y-1.5 group-focus-visible/tile:-translate-y-1.5 motion-reduce:transform-none motion-reduce:transition-none">
        <StackLogo stack={stack} />
      </span>
      <span className="relative flex flex-col items-center leading-tight">
        <span className="block text-sm font-medium text-[#c9c9c9] transition-colors duration-300 group-hover/tile:text-white motion-reduce:transition-none">{stack.name}</span>
        <span className="font-mono2 mt-1.5 inline-block rounded-full border border-transparent px-2 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#666666] transition-colors duration-300 group-hover/tile:border-[#ff6b00]/60 group-hover/tile:bg-[#ff6b00]/10 group-hover/tile:text-[#ff9e45] group-focus-visible/tile:border-[#ff6b00]/60 group-focus-visible/tile:bg-[#ff6b00]/10 group-focus-visible/tile:text-[#ff9e45] motion-reduce:transition-none">{stack.cat}</span>
      </span>
    </a>
  );
}

function StackStrip() {
  return (
    <section aria-label="Stacks and integrations VIGILA checks — not clients" className="bg-[#000000]">
      <div className="shell section-pad">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#ff6b00]">Stacks · integrations</p>
            <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
              Built with AI? We check it.
            </h2>
          </div>
          <p className="font-mono2 text-[10px] uppercase tracking-[0.16em] text-[#666666]">
            Stacks we check — not clients
          </p>
        </div>

        <div className="mt-12 grid grid-cols-2 border border-white/10 bg-white/10 gap-px sm:grid-cols-3 lg:grid-cols-7">
          {STACKS.map((stack) => (
            <StackTileLink key={stack.name} stack={stack} />
          ))}
          <a href="#scanner" className="group/tile flex min-h-[132px] flex-col items-center justify-center gap-2 bg-[#ededed] px-4 py-6 text-center text-black">
            <span className="font-display text-lg font-medium">Run free scan</span>
            <span className="flex items-center gap-2 text-sm text-[#444444]">45 checks <I d={P.arrow} size={15} /></span>
          </a>
        </div>

        <div className="grid border-x border-b border-white/10 lg:grid-cols-[1fr_1fr_1.35fr]">
          <div className="flex min-h-32 items-center gap-4 border-b border-white/10 px-6 py-7 lg:border-b-0 lg:border-r">
            <span className="font-display text-4xl font-medium">45</span>
            <span className="text-sm leading-relaxed text-[var(--dim)]">passive checks<br />per scan</span>
          </div>
          <div className="flex min-h-32 items-center gap-4 border-b border-white/10 px-6 py-7 lg:border-b-0 lg:border-r">
            <span className="font-display text-4xl font-medium">€20M</span>
            <span className="text-sm leading-relaxed text-[var(--dim)]">GDPR ceiling<br />or 4% turnover</span>
          </div>
          <div className="flex min-h-32 flex-col justify-center bg-[#141414] px-6 py-7">
            <p className="font-display text-2xl font-medium leading-snug">“See the flaw before an attacker — or a regulator — does.”</p>
            <p className="font-mono2 mt-3 text-[10px] uppercase tracking-[0.16em] text-[#666666]">VIGILA principle · not a client quote</p>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Technologies our checks cover — not clients (Sergut screenshot strip:
   Revolut, Microsoft, Salesforce, GitHub, Cisco, ByteDance, Red Hat).
   Official monochrome marks from simple-icons where available;
   Microsoft (four squares) and Salesforce (wordmark) have no
   simple-icons mark, so they are shown as faithful wordmarks.
   Grey on black like the reference, white on hover. No client,
   partner or endorsement claim. */
const TECHS: Array<{ name: string; cat: string; path?: string; squares?: boolean }> = [
  { name: "Revolut", cat: "Fintech", path: siRevolut.path },
  { name: "Microsoft", cat: "Cloud", squares: true },
  { name: "salesforce", cat: "CRM" },
  { name: "GitHub", cat: "Code", path: siGithub.path },
  { name: "GitLab", cat: "Code", path: siGitlab.path },
  { name: "CISCO", cat: "Network", path: siCisco.path },
  { name: "ByteDance", cat: "Platform", path: siBytedance.path },
  { name: "Red Hat", cat: "Infrastructure", path: siRedhat.path },
];

function TechStrip() {
  return (
    <section aria-label="Technologies VIGILA checks — not clients" className="border-b border-[rgba(255,255,255,0.1)] bg-black">
      <div className="shell py-14 lg:py-20">
        <p className="font-mono2 text-[10px] uppercase tracking-[0.16em] text-[#666666]">
          TECHNOLOGIES OUR CHECKS COVER — NOT CLIENTS
        </p>
        <LogoMarquee
          label="Technologies VIGILA checks — not clients"
          speed={30}
          itemClassName=""
          className="mt-8 border border-white/10 bg-black"
          logos={TECHS.map((t) => ({
            kind: "node" as const,
            alt: t.name,
            node: (
              <span
                title={`${t.name} — ${t.cat}`}
                className="flex min-h-[104px] w-[220px] items-center justify-center gap-2.5 border-r border-white/10 bg-black px-4 text-[#777777] transition-colors duration-300 hover:text-white motion-reduce:transition-none"
              >
                {t.path && (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-6 w-6 shrink-0 fill-current"><path d={t.path} /></svg>
                )}
                {t.squares && (
                  <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5 shrink-0 fill-current">
                    <rect x="2" y="2" width="9.5" height="9.5" /><rect x="12.5" y="2" width="9.5" height="9.5" />
                    <rect x="2" y="12.5" width="9.5" height="9.5" /><rect x="12.5" y="12.5" width="9.5" height="9.5" />
                  </svg>
                )}
                <span className="font-display whitespace-nowrap text-[19px] font-semibold leading-none tracking-tight">{t.name}</span>
              </span>
            ),
          }))}
        />
        <p className="mt-5 text-[11px] leading-relaxed text-[#666666]">
          Shown as stacks and technologies our scan checks — not VIGILA clients, partners or endorsements. Brand marks via Simple Icons; Microsoft and Salesforce as wordmarks.
        </p>
      </div>
    </section>
  );
}

function VulnBanner({ onCallback }: { onCallback: () => void }) {
  return (
    <section aria-label="Report a vulnerability" className="border-t border-[rgba(255,255,255,0.1)]">
      <div className="shell section-pad">
        <div className="relative overflow-hidden rounded-[12px] border border-white/10 p-6 sm:p-8"
          style={{ background: "radial-gradient(620px 230px at 50% -60px, rgba(255,107,0,0.15), transparent 62%), radial-gradient(120% 170% at 18% 0%, #161616, #000000 72%)" }}>
          <div className="relative flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-[560px]">
              <h2 className="font-display text-2xl leading-snug">Report a vulnerability</h2>
              <p className="mt-2 leading-relaxed text-[var(--dim)]">
                Found something on a site we protect, or on VIGILA? Tell us confidentially.
              </p>
            </div>
            <button type="button" onClick={onCallback}
              className="shrink-0 self-start whitespace-nowrap rounded-full border border-white/25 bg-white/5 px-5 py-2.5 text-sm font-medium text-[#ededed] backdrop-blur-md transition-colors hover:border-[#ff6b00]/70 sm:self-center">
              Contact security →
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement("textarea");
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      ta.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };
  return (
    <button type="button" onClick={copy} aria-label={label}
      className="font-mono2 shrink-0 border border-white/20 px-2.5 py-1 text-[11px] text-[#a1a1a1] transition-colors hover:border-[#ff6b00]/70 hover:text-[#ededed]">
      {copied ? "Copied ✓" : "Copy"}
    </button>
  );
}

function SurfacesSection({ onCallback }: { onCallback: () => void }) {
  const cards = [
    {
      tag: "WEB", title: "Web scan", desc: "The free intensive scan runs 45 passive checks: enter a domain, get a weighted score, real problem counts and example findings in about 30 seconds; full details unlock on a specialist call. Nothing to install.",
      action: <a href="#scanner" className="font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">Run free scan →</a>,
    },
    {
      tag: "AGENT", title: "VIGILA Agent", desc: "Installed for your authorized domain — never a downloadable file. GDPR-specialist analysis, domain vulnerability discovery and every flaw intercepted into one fix queue:",
      action: (
        <span className="block border border-white/10 bg-black px-3 py-2.5">
          <AsciiBanner size="sm" className="mb-3" />
          <span className="flex items-start justify-between gap-2">
            <code className="font-mono2 min-w-0 text-[11.5px] leading-snug"><KaliPrompt command="vigila install yoursite.com" /></code>
            <CopyButton text="vigila install yoursite.com" label="Copy agent install command" />
          </span>
          <a href="#/agent" className="mt-2.5 block text-sm font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">
            Install the agent →
          </a>
        </span>
      ),
    },
    {
      tag: "MOBILE", title: "Mobile support", desc: "Support chat on this page, or a specialist callback at our expense — message-style, from your phone, no app to download.",
      action: <button type="button" onClick={onCallback} className="font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">Book a callback →</button>,
    },
    {
      tag: "REPORT", title: "Report", desc: "Every fix ships with a before/after report — PDF for people, structured data for your records. Example finding:",
      action: (
        <span className="flex items-center justify-between gap-2 border border-white/10 bg-black px-3 py-2">
          <code className="font-mono2 min-w-0 break-all text-[11.5px] leading-snug text-[#ededed]">{`{"finding":"csp-missing","severity":"high"}`}</code>
          <CopyButton text={`{"finding":"csp-missing","severity":"high","gdpr":"Art. 32"}`} label="Copy example report finding" />
        </span>
      ),
    },
  ];
  const features: Array<[string, string]> = [
    ["Any stack", "WordPress to custom code — if it answers on the web, we can check it."],
    ["Any device", "Scan, chat and reports work from phone, tablet or desktop."],
    ["Multi-site plans", "Guard covers up to 3 sites, Sentinel up to 10 — one senior team."],
    ["Continuous monitoring", "Re-scans watch for new pixels, expired certs and drift."],
    ["Human approval before fixes", "We change nothing on your site without your written approval."],
    ["Rollback-ready changes", "Every fix is documented and reversible, with proof after."],
  ];
  return (
    <section id="surfaces" aria-label="One service, every surface" className="border-b border-[rgba(255,255,255,0.1)]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">VIGILA / SURFACES</p>
        <h2 className="font-display mt-4 text-[34px] leading-[1.08] tracking-[-0.02em] md:text-[46px] lg:text-[52px]">Every surface.</h2>
        <p className="mt-5 max-w-[640px] leading-relaxed text-[var(--dim)]">
          Browser, terminal, phone or PDF — the same senior team and the same findings list,
          wherever you meet it.
        </p>
        <div className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map((c) => (
            <article key={c.tag} className="flex flex-col bg-black p-6">
              <p className="font-mono2 text-[10px] tracking-[0.2em] text-[#ff6b00]">{c.tag}</p>
              <h3 className="font-display mt-3 text-xl">{c.title}</h3>
              <p className="mt-2.5 flex-1 text-sm leading-relaxed text-[var(--dim)]">{c.desc}</p>
              <div className="mt-5">{c.action}</div>
            </article>
          ))}
        </div>
        <div className="mt-px grid gap-px border border-t-0 border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(([t, d], i) => (
            <div key={t} className="bg-[#0a0a0a] p-6">
              <p className="font-mono2 text-[11px] text-[#666666]">{String(i + 1).padStart(2, "0")}</p>
              <h3 className="font-display mt-2 text-base">{t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{d}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const RISK_ROWS: Array<[string, string, number]> = [
  ["Trackers before consent", "GDPR Art. 5 & 7", 29.7],
  ["Missing CSP", "GDPR Art. 32", 24.8],
  ["Insecure cookies", "GDPR Art. 32", 19.8],
  ["No privacy page", "GDPR Art. 13–14", 13.9],
  ["Forms", "GDPR Art. 32", 7.9],
  ["Other checks", "Mixed", 3.9],
];

function RiskBreakdown() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) { setOn(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setOn(true);
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="mt-14 grid gap-10 border-t border-white/10 pt-12 lg:grid-cols-[320px_minmax(0,1fr)] lg:gap-16">
      <div>
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">RISK BREAKDOWN</p>
        <h3 className="font-display mt-3 text-3xl leading-tight">Where the risk sits</h3>
        <p className="mt-4 leading-relaxed text-[var(--dim)]">
          Fix priority follows the mix: criticals first, then compliance gaps, every step tracked
          in your report. This is an example scan — yours is drawn from your real domain.
        </p>
        <a href="#scanner" className="mt-5 inline-block font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">
          Run free scan →
        </a>
      </div>
      <div className="border border-white/10 bg-black p-5 sm:p-6" role="img"
        aria-label="Example scan breakdown of 8 findings: trackers before consent 29.7 percent, missing CSP 24.8, insecure cookies 19.8, no privacy page 13.9, forms 7.9, other checks 3.9.">
        <div className="flex items-baseline justify-between gap-3 border-b border-white/10 pb-4">
          <span className="font-display text-xl">8 findings</span>
          <span className="font-mono2 text-[10px] tracking-[0.16em] text-[#666666]">EXAMPLE SCAN · SHARE OF RISK</span>
        </div>
        <ul className="mt-2">
          {RISK_ROWS.map(([name, refLabel, pct], i) => (
            <li key={name} className="border-b border-white/5 py-3 last:border-b-0">
              <div className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate text-sm text-[#ededed]">{name}
                  <span className="font-mono2 ml-2 hidden text-[10px] tracking-[0.12em] text-[#666666] sm:inline">{refLabel}</span>
                </span>
                <span className={`font-mono2 shrink-0 text-sm tabular-nums ${i === 0 ? "text-[#ff6b00]" : "text-[#a1a1a1]"}`}>{pct.toFixed(1)}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div className={`h-full rounded-full transition-[width] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${i === 0 ? "bg-[#ff6b00]" : "bg-[#8a8a8a]"}`}
                  style={{ width: on ? `${pct}%` : "0%", transitionDelay: `${i * 110}ms` }} />
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function MonthlyProtection({ onCallback }: { onCallback: () => void }) {
  return (
    <section aria-label="Monthly protection" className="border-b border-[rgba(255,255,255,0.1)]">
      <div className="mx-auto w-[min(1184px,calc(100%-48px))] px-0 py-16 text-center sm:w-[min(1184px,calc(100%-128px))] sm:py-24">
        <h2 className="font-mono2 text-[32px] font-medium leading-[1.08] tracking-[-1.6px] text-[#ededed] sm:text-[40px] sm:tracking-[-2px]">
          Looking for monthly protection?
        </h2>
        <p className="mx-auto mt-6 max-w-[440px] leading-relaxed text-[var(--dim)]">
          Audit &amp; Fix is one-time. Guard keeps monitoring, fixes and senior review running
          every month for €990.
        </p>
        <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
          <a href="#/pricing" className="font-mono2 bg-[#ededed] px-7 py-3.5 text-sm font-semibold uppercase tracking-[0.08em] text-black">
            See Guard plan
          </a>
          <button type="button" onClick={onCallback}
            className="font-mono2 border border-white/25 px-7 py-3.5 text-sm font-medium uppercase tracking-[0.08em] text-[#ededed] transition-colors hover:border-[#ff6b00]/70">
            Book callback
          </button>
        </div>
      </div>
    </section>
  );
}

function RiskForecast() {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);
  const [tip, setTip] = useState<number | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (reducedMotion()) { setOn(true); return; }
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      setOn(true);
    }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Example projection: risk index 0-100, safe limit 60.
  const pts = [
    { week: "Week 1", v: 36, kind: "Current risk" },
    { week: "Week 2", v: 44, kind: "Current risk" },
    { week: "Week 3", v: 52, kind: "Current risk" },
    { week: "Week 4", v: 72, kind: "Forecast without fixes" },
  ];
  const X = [90, 260, 430, 580];
  const Y = (v: number) => 272 - v * 2.48;
  const line = (idx: number[]) => idx.map((i) => `${X[i]},${Y(pts[i]!.v)}`).join(" ");
  return (
    <div ref={ref} className="mt-14 border-t border-white/10 pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">RISK EXPOSURE FORECAST · EXAMPLE PROJECTION</p>
          <h3 className="font-display mt-3 text-3xl leading-tight">Left alone, risk compounds.</h3>
        </div>
        <div className="flex items-center gap-3">
          <span className="font-mono2 text-3xl tabular-nums text-[#ededed]">52<span className="text-lg text-[#666666]">/100</span></span>
          <span className="font-mono2 border border-[#ff6b00]/70 px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#ff6b00]">TREND EXCEEDS SAFE LIMIT</span>
        </div>
      </div>
      <div className="mt-6 border border-white/10 bg-black p-5 sm:p-6">
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-[var(--dim)]" aria-label="Chart legend">
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-6 bg-[#a1a1a1]" />Current risk</li>
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-6 bg-[#ff6b00] [background-image:repeating-linear-gradient(90deg,#ff6b00_0_5px,transparent_5px_9px)]" />Forecast without fixes</li>
          <li className="flex items-center gap-2"><span aria-hidden="true" className="h-0.5 w-6 [background-image:repeating-linear-gradient(90deg,#666666_0_4px,transparent_4px_8px)]" />Safe limit (60)</li>
        </ul>
        <div className="relative mt-4">
          <svg viewBox="0 0 640 320" className="block w-full" role="img"
            aria-label="Example projection chart: risk index rises from 36 in week 1 to 52 in week 3, then forecast without fixes reaches 72 in week 4, above the safe limit of 60.">
            <defs>
              <clipPath id="forecast-reveal">
                <rect x="0" y="0" height="320" style={{ width: on ? 640 : 0, transition: "width 1.4s cubic-bezier(0.16,1,0.3,1)" }} />
              </clipPath>
            </defs>
            {[0, 25, 50, 75, 100].map((v) => (
              <g key={v}>
                <line x1="48" x2="616" y1={Y(v)} y2={Y(v)} stroke="rgba(255,255,255,0.07)" strokeWidth="1" />
                <text x="40" y={Y(v) + 4} textAnchor="end" fill="#666666" fontSize="11" fontFamily="OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace">{v}</text>
              </g>
            ))}
            <line x1="48" x2="616" y1={Y(60)} y2={Y(60)} stroke="#666666" strokeWidth="1.2" strokeDasharray="5 5" />
            <text x="468" y={Y(60) - 8} textAnchor="end" fill="#a1a1a1" fontSize="11" fontFamily="OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace">SAFE LIMIT 60</text>
            <g clipPath="url(#forecast-reveal)">
              <polygon points={`90,272 ${line([0, 1, 2])} 430,272`} fill="rgba(255,255,255,0.05)" />
              <polyline points={line([0, 1, 2])} fill="none" stroke="#a1a1a1" strokeWidth="2.2" strokeLinejoin="round" />
              <polyline points={line([2, 3])} fill="none" stroke="#ff6b00" strokeWidth="2.2" strokeDasharray="7 6" strokeLinejoin="round" />
            </g>
            {pts.map((p, i) => (
              <g key={p.week}>
                <circle cx={X[i]} cy={Y(p.v)} r="5" fill="#000" stroke={i === 3 ? "#ff6b00" : "#ededed"} strokeWidth="2" />
                <circle cx={X[i]} cy={Y(p.v)} r="18" fill="transparent" tabIndex={0}
                  role="button" aria-label={`${p.week}: ${p.kind}, risk index ${p.v} of 100`}
                  onMouseEnter={() => setTip(i)} onMouseLeave={() => setTip(null)}
                  onFocus={() => setTip(i)} onBlur={() => setTip(null)}>
                  <title>{`${p.week} — ${p.kind}: ${p.v}/100`}</title>
                </circle>
                <text x={X[i]} y="300" textAnchor="middle" fill="#666666" fontSize="12" fontFamily="OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace">{p.week}</text>
              </g>
            ))}
          </svg>
          {tip !== null && (
            <div aria-hidden="true" className="font-mono2 pointer-events-none absolute -translate-x-1/2 -translate-y-full whitespace-nowrap border border-white/20 bg-[#0a0a0a] px-3 py-2 text-[11px] text-[#ededed]"
              style={{ left: `${(X[tip]! / 640) * 100}%`, top: `${(Y(pts[tip]!.v) / 320) * 100}%`, marginTop: -12 }}>
              {pts[tip]!.week} · {pts[tip]!.kind}: <span className={tip === 3 ? "text-[#ff6b00]" : ""}>{pts[tip]!.v}/100</span>
            </div>
          )}
        </div>
        <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
          Example projection, not client data: new pixels, updates and AI edits push exposure up
          every week. Monitoring catches the climb; fixes bring it back under the limit.
        </p>
      </div>
    </div>
  );
}

function EnterpriseColumns() {
  const cols: Array<[string, string, string]> = [
    [P.shield, "Security Review", "How we handle your data, retention and GDPR duties — documents ready for your review, shared on a callback. No badges we have not earned."],
    [P.wrench, "Deployment & Fixes", "Fixes applied on your existing stack, staged before production where possible, documented and rollback-ready. Nothing changes without your written approval."],
    [P.file, "Pricing & Contracts", "High-ticket scope with monthly plans, confirmed in writing before work starts. No checkout, no fake discounts, no surprise line items."],
  ];
  return (
    <div className="mt-16 grid gap-8 border-t border-white/10 pt-12 md:grid-cols-3 md:gap-16">
      {cols.map(([icon, title, text]) => (
        <div key={title}>
          <span className="text-[#a1a1a1]"><I d={icon} size={40} /></span>
          <h3 className="font-mono2 mt-5 text-sm font-medium uppercase tracking-[0.14em] text-[#ededed]">{title}</h3>
          <p className="mt-3 leading-relaxed text-[var(--dim)]">{text}</p>
        </div>
      ))}
    </div>
  );
}

function CoverageSection({ onCallback }: { onCallback: () => void }) {
  const chips: Array<[string, string]> = [
    ["Security headers", "#scanner"], ["Cookies", "#scanner"], ["Trackers & consent", "#ssh-terminal"],
    ["Forms", "#scanner"], ["Privacy & legal", "#faq"], ["Attack paths", "#ssh-terminal"],
    ["Monitoring", "#/pricing"], ["GDPR 2027", "#gdpr"],
  ];
  const node = (x: number, y: number, title: string, sub: string, hot = false) => (
    <g key={title}>
      <rect x={x} y={y} width="130" height="54" rx="12" fill="#0a0a0a" stroke={hot ? "#ff6b00" : "rgba(255,255,255,0.18)"} strokeWidth="1" />
      <text x={x + 65} y={y + 24} textAnchor="middle" fill="#ededed" fontSize="14" fontFamily="OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace">{title}</text>
      <text x={x + 65} y={y + 42} textAnchor="middle" fill="#666666" fontSize="10.5" fontFamily="OpenMono, ui-monospace, SFMono-Regular, Menlo, monospace">{sub}</text>
    </g>
  );
  return (
    <section id="coverage" aria-label="Coverage" className="border-b border-[rgba(255,255,255,0.1)]">
      <div className="shell section-pad flex flex-col-reverse gap-10 lg:grid lg:grid-cols-2 lg:items-center lg:gap-20">
        <figure className="relative overflow-hidden rounded-[12px] border border-white/10 bg-black">
          <svg viewBox="0 0 520 520" className="block aspect-square w-full" role="img"
            aria-label="Example scan map: internet traffic reaches yoursite.com, then forms, trackers and cookies, then your data. Eight findings, three critical.">
            <defs>
              <marker id="cov-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M0 0L10 5L0 10z" fill="#666666" />
              </marker>
            </defs>
            <path d="M160 77 H188" fill="none" stroke="#666666" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M265 104 C265 160 95 165 95 208" fill="none" stroke="#3a3a3a" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M265 104 V208" fill="none" stroke="#ff6b00" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M265 104 C265 160 435 165 435 208" fill="none" stroke="#3a3a3a" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M95 274 C95 340 200 345 235 378" fill="none" stroke="#3a3a3a" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M265 274 V378" fill="none" stroke="#ff6b00" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            <path d="M435 274 C435 340 330 345 295 378" fill="none" stroke="#3a3a3a" strokeWidth="1" className="packet-line" markerEnd="url(#cov-arrow)" />
            {node(30, 50, "Internet", "every visitor")}
            {node(200, 50, "yoursite.com", "headers · TLS")}
            {node(30, 220, "Forms", "login · checkout")}
            {node(200, 220, "Trackers", "before consent", true)}
            {node(370, 220, "Cookies", "session flags")}
            {node(200, 390, "Your data", "names · emails")}
            <circle cx="330" cy="50" r="4" fill="#ff6b00" className="pulse-dot" />
          </svg>
          <span className="font-mono2 absolute left-4 top-4 border border-white/20 bg-black/80 px-2.5 py-1 text-[11px] tracking-[0.14em] text-[#ededed]">[8 findings]</span>
          <span className="font-mono2 absolute right-4 top-4 border border-[#ff6b00]/60 bg-black/80 px-2.5 py-1 text-[11px] tracking-[0.14em] text-[#ff6b00]">[3 critical]</span>
          <span className="font-mono2 absolute bottom-4 left-4 text-[11px] tracking-[0.14em] text-[#666666]">EXAMPLE SCAN MAP</span>
        </figure>
        <div>
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">VIGILA / COVERAGE</p>
          <h2 className="font-display mt-4 text-[36px] leading-[1.1] tracking-[-0.02em]">
            Secure your site with real-time visibility.
          </h2>
          <p className="mt-5 leading-relaxed text-[var(--dim)]">
            See exactly where your site is exposed — security headers, cookies, trackers,
            forms and legal pages — and how it changes over time. Every finding ranked by
            real risk, mapped to the GDPR article behind it, then fixed by our senior team.
          </p>
          <div className="mt-8 flex flex-wrap gap-2.5">
            {chips.map(([label, href]) => (
              <a key={label} href={href}
                className="group flex items-center gap-1.5 rounded-[6px] border border-white/15 px-4 py-2 text-sm text-[#ededed] transition-colors hover:border-[#ff6b00]/60">
                {label}
                <span aria-hidden="true" className="-translate-x-1 text-[#ff6b00] opacity-0 transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100">→</span>
              </a>
            ))}
          </div>
          <button type="button" onClick={onCallback}
            className="mt-9 flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
            Book a specialist callback <I d={P.arrow} size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}

const ENDINGS = {
  without: {
    label: "WITHOUT VIGILA", unit: "DAYS OF EXPOSURE", max: 212, end: "CEILING: UP TO €20M / 4%",
    steps: [
      ["DAY 0", "AI builder installs the pixel", "Analytics and ads start sending data on page load."],
      ["DAY 9", "Data flows before consent", "Every visitor is tracked before they can choose."],
      ["DAY 47", "A visitor complains", "The complaint lands with the regulator, with screenshots."],
      ["DAY 96", "Regulator asks for records", "No consent logs, no policy, no documentation to show."],
      ["DAY 212", "Exposure priced at the ceiling", "Gravity, duration and negligence set the number."],
    ],
  },
  with: {
    label: "WITH VIGILA", unit: "DAYS TO CLOSED & PROVEN", max: 4, end: "✓ CLOSED WITH PROOF",
    steps: [
      ["MIN 0", "Free scan flags the pixel", "Critical finding, explained in plain English."],
      ["HOUR 2", "Consent gating switched on", "Trackers blocked until explicit acceptance."],
      ["DAY 1", "Headers & cookies hardened", "CSP, HSTS and session flags applied by our team."],
      ["DAY 2", "Re-scan proves the fix", "Before/after report with your new score."],
      ["DAY 4", "Monitoring takes over", "The next flaw alerts you, not the regulator."],
    ],
  },
} as const;

/** Without/with comparison timeline with replay slider (Palisade dark section layout). */
function EndingTimeline() {
  const [mode, setMode] = useState<"without" | "with">("without");
  const [progress, setProgress] = useState(100);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const data = ENDINGS[mode];
  const replay = () => {
    if (timer.current) clearInterval(timer.current);
    if (reducedMotion()) { setProgress(100); return; }
    setProgress(0);
    timer.current = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) { if (timer.current) clearInterval(timer.current); return 100; }
        return p + 2;
      });
    }, 45);
  };
  useEffect(() => () => { if (timer.current) clearInterval(timer.current); }, []);
  const card = (key: "without" | "with") => {
    const d = ENDINGS[key];
    const isActive = mode === key;
    const shown = isActive ? progress : 100;
    return (
      <article className={`rounded-[6px] border p-5 transition-opacity sm:p-6 ${isActive ? "border-[rgba(255,255,255,0.28)] bg-[#0a0a0a]" : "border-[rgba(255,255,255,0.12)] bg-[#0a0a0a] opacity-70"}`}>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg font-medium">{key === "without" ? "Without VIGILA" : "With VIGILA"}</h3>
          <span className={`font-mono2 text-[11px] tracking-[1.98px] ${key === "without" ? "text-[#ededed]" : "text-[#a1a1a1]"}`}>{d.end}</span>
        </div>
        <ol className="mt-6 grid gap-5 sm:grid-cols-5 sm:gap-3">
          {d.steps.map(([when, title, text], i) => {
            const on = shown >= i * 25;
            const last = i === d.steps.length - 1;
            return (
              <li key={when} className={`relative border-t-2 pt-4 transition-opacity ${on ? "opacity-100" : "opacity-30"} ${key === "with" && i >= 3 ? "border-[#a1a1a1]" : "border-white/15"}`}>
                <span className={`absolute -top-[9px] left-0 flex h-4 w-4 items-center justify-center rounded-full border-2 ${key === "with" && i >= 3 ? "border-[#a1a1a1] bg-[#a1a1a1] text-black" : "border-[#ff6b00] bg-[#000000]"}`}>
                  {key === "with" && i >= 3 ? <I d={P.check} size={10} /> : <span className="h-1.5 w-1.5 rounded-full bg-[#ededed]" />}
                </span>
                <p className={`font-mono2 text-[11px] tracking-[1.98px] ${key === "with" && i >= 3 ? "text-[#a1a1a1]" : "text-[#ededed]"}`}>{when}</p>
                <p className="mt-1.5 text-sm font-medium leading-snug">{title}</p>
                <p className="mt-1 hidden text-[13px] leading-relaxed text-[var(--dim)] lg:block">{text}</p>
                {last && <span className="sr-only">Final step</span>}
              </li>
            );
          })}
        </ol>
      </article>
    );
  };
  return (
    <div className="grid gap-10 lg:grid-cols-[0.85fr_2fr]">
      <div>
        <div className="grid gap-2" role="group" aria-label="Choose the ending">
          {(["without", "with"] as const).map((key) => (
            <button key={key} type="button" aria-pressed={mode === key}
              onClick={() => { setMode(key); setProgress(100); }}
              className={`font-mono2 flex items-center gap-2.5 rounded-[6px] px-4 py-3.5 text-left text-[11px] tracking-[1.98px] ${mode === key ? "bg-[#ededed] font-medium text-black" : "border border-[rgba(255,255,255,0.2)] text-[var(--dim)]"}`}>
              <span className={`h-2 w-2 rounded-full ${key === "without" ? "bg-[#ff6b00]" : "bg-[#a1a1a1]"}`} />
              {ENDINGS[key].label}
            </button>
          ))}
        </div>
        <p className="font-display mt-10 text-8xl font-medium leading-none" aria-live="polite">
          {Math.round((progress / 100) * data.max)}
        </p>
        <p className="font-mono2 mt-3 text-[11px] tracking-[1.98px] text-[#ededed]">{data.unit}</p>
        <div className="mt-8 flex items-center gap-4">
          <input type="range" min={0} max={100} value={progress} onChange={(e) => setProgress(Number(e.target.value))}
            className="ba-range flex-1" aria-label="Scrub the timeline" />
          <button type="button" onClick={replay}
            className="shrink-0 rounded-[6px] bg-[#ededed] px-4 py-2.5 text-sm font-medium text-black">Replay</button>
        </div>
        <p className="mt-5 text-sm leading-relaxed text-[var(--dim)]">
          Illustrative scenario based on the most common AI-builder flaw. Fine ceilings are statutory maximums, not predictions.
        </p>
      </div>
      <div className="grid gap-4">
        {card("without")}
        {card("with")}
      </div>
    </div>
  );
}

/** Animated canvas: colour blocks ride a conveyor toward the VIGILA gate.
    Mode drives the gate: idle / blocked (red) / passed (green) / attack (packets bounce off). */
function GateCanvas({ modeRef }: { modeRef: { current: "idle" | "blocked" | "passed" | "attack" } }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const COLORS = ["#3a3a3a", "#262626", "#666666", "#a1a1a1", "#ededed"];
    let raf = 0;
    let t0 = performance.now();
    const draw = (now: number) => {
      const parent = canvas.parentElement;
      const w = canvas.width = parent?.clientWidth ?? 800;
      const h = canvas.height = parent?.clientHeight ?? 320;
      const t = (now - t0) / 1000;
      const mode = modeRef.current;
      ctx.clearRect(0, 0, w, h);
      // floor grid
      ctx.strokeStyle = "rgba(255,255,255,0.07)";
      ctx.lineWidth = 1;
      for (let i = -6; i <= 6; i++) {
        ctx.beginPath();
        ctx.moveTo(w / 2 + i * w * 0.07, h * 0.55);
        ctx.lineTo(w / 2 + i * w * 0.2, h);
        ctx.stroke();
      }
      for (const fy of [0.62, 0.74, 0.88]) {
        ctx.beginPath(); ctx.moveTo(0, h * fy); ctx.lineTo(w, h * fy); ctx.stroke();
      }
      // belt
      const y0 = h * 0.78, y1 = h * 0.52;
      ctx.fillStyle = "#0a0a0a";
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.beginPath();
      ctx.moveTo(w * 0.04, y0); ctx.lineTo(w * 0.86, y1); ctx.lineTo(w * 0.97, y1 + h * 0.09); ctx.lineTo(w * 0.15, y0 + h * 0.09);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      const gateX = w * 0.58;
      const gateY = y0 + (y1 - y0) * ((gateX / w - 0.04) / 0.82);
      // blocks riding the belt
      const cube = (x: number, y: number, s: number, color: string) => {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x, y - s); ctx.lineTo(x + s, y - s / 2); ctx.lineTo(x, y); ctx.lineTo(x - s, y - s / 2);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(x - s, y - s / 2); ctx.lineTo(x, y); ctx.lineTo(x, y + s); ctx.lineTo(x - s, y + s / 2);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 0.5;
        ctx.beginPath();
        ctx.moveTo(x + s, y - s / 2); ctx.lineTo(x, y); ctx.lineTo(x, y + s); ctx.lineTo(x + s, y + s / 2);
        ctx.closePath(); ctx.fill();
        ctx.globalAlpha = 1;
      };
      for (let i = 0; i < 5; i++) {
        let p = ((t * 0.07 + i * 0.2) % 1);
        if (mode === "blocked") p = Math.min(p, 0.52 + (i % 3) * 0.015);
        const x = w * (0.08 + p * 0.82);
        const y = y0 + (y1 - y0) * p - h * 0.045 + Math.sin(t * 2 + i) * 2;
        cube(x, y, Math.min(26, w * 0.032), COLORS[i % COLORS.length] ?? "#666666");
      }
      // gate arch
      const gateColor = mode === "blocked" || mode === "attack" ? "#ff6b00" : mode === "passed" ? "#ededed" : "#666666";
      ctx.fillStyle = gateColor;
      const gw = Math.min(16, w * 0.02), gh = h * 0.34;
      ctx.fillRect(gateX - w * 0.055, gateY - gh, gw, gh);
      ctx.globalAlpha = 0.7;
      ctx.fillRect(gateX + w * 0.055, gateY - gh - h * 0.03, gw, gh);
      ctx.globalAlpha = 1;
      ctx.beginPath();
      ctx.moveTo(gateX - w * 0.055, gateY - gh);
      ctx.lineTo(gateX + w * 0.055 + gw, gateY - gh - h * 0.03);
      ctx.lineTo(gateX + w * 0.055 + gw, gateY - gh - h * 0.03 + 14);
      ctx.lineTo(gateX - w * 0.055, gateY - gh + 14);
      ctx.closePath(); ctx.fill();
      // gate verdict glyph
      ctx.strokeStyle = gateColor;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(gateX, gateY - gh - h * 0.09, 17, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      if (mode === "blocked" || mode === "attack") {
        const cx = gateX, cy = gateY - gh - h * 0.09;
        ctx.moveTo(cx - 6, cy - 6); ctx.lineTo(cx + 6, cy + 6);
        ctx.moveTo(cx + 6, cy - 6); ctx.lineTo(cx - 6, cy + 6);
      } else {
        const cx = gateX, cy = gateY - gh - h * 0.09;
        ctx.moveTo(cx - 7, cy); ctx.lineTo(cx - 2, cy + 6); ctx.lineTo(cx + 8, cy - 6);
      }
      ctx.stroke();
      // attack packets bouncing off the shield
      if (mode === "attack") {
        for (let i = 0; i < 6; i++) {
          const p = ((t * 0.55 + i * 0.17) % 1);
          const sx = w * 0.98 - p * w * 0.34;
          const sy = h * (0.2 + (i % 3) * 0.12) + p * h * 0.18;
          ctx.fillStyle = p > 0.85 ? "#a1a1a1" : "#ff6b00";
          ctx.fillRect(sx, sy, 7, 7);
        }
      }
      if (!reducedMotion()) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [modeRef]);
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />;
}

const STAY_FIXED_CARDS = [
  { icon: P.shield, color: "#a1a1a1", title: "Merges are gated", text: "Every deploy and merge is re-checked before it goes live. A change that drops a header or reopens a cookie flag does not ship — it bounces back with the reason." },
  { icon: P.spark, color: "#a1a1a1", title: "AI agents get blocked", text: "Your AI builder, chatbot or coding agent tries to add a pixel, a key or an insecure form? The gate stops it at the door and tells you exactly what it attempted." },
  { icon: P.bug, color: "#a1a1a1", title: "Re-attack, on purpose", text: "We re-test your site the way an attacker and a regulator would: same flaws, same probes, on a schedule. If a fix ever regresses, we know before they do." },
  { icon: P.lock, color: "#a1a1a1", title: "Never ships twice", text: "Every closed finding becomes a permanent regression test. The same flaw cannot quietly come back in a redesign, a plugin update or an AI rebuild." },
];

/** Interactive demo: simulate a risky change, watch the gate block it, re-attack, prove it stays fixed. */
function StayFixedDemo() {
  const modeRef = useRef<"idle" | "blocked" | "passed" | "attack">("idle");
  const [log, setLog] = useState<Array<{ tone: "dim" | "bad" | "ok" | "warn"; text: string }>>([
    { tone: "dim", text: "Gate armed. Monitoring every merge, deploy and AI-agent change." },
  ]);
  const [busy, setBusy] = useState(false);
  const timers = useRef<Array<ReturnType<typeof setTimeout>>>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const run = (script: Array<[number, "idle" | "blocked" | "passed" | "attack", "dim" | "bad" | "ok" | "warn", string]>) => {
    if (busy) return;
    setBusy(true);
    const speed = reducedMotion() ? 0 : 1;
    script.forEach(([delay, mode, tone, text]) => {
      timers.current.push(setTimeout(() => {
        modeRef.current = mode;
        setLog((l) => [...l.slice(-5), { tone, text }]);
      }, delay * speed));
    });
    const total = (script[script.length - 1]?.[0] ?? 0) * speed;
    timers.current.push(setTimeout(() => { modeRef.current = "idle"; setBusy(false); }, total + 1600 * speed));
  };

  const toneCls = { dim: "text-[var(--dim)]", bad: "text-[#ff6b00]", ok: "text-[#a1a1a1]", warn: "text-[#ff9e45]" } as const;
  return (
    <div>
      <div className="grid overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.14)] bg-[#0a0a0a] lg:grid-cols-[1.35fr_1fr]">
        <div className="relative min-h-[300px] sm:min-h-[360px]">
          <GateCanvas modeRef={modeRef} />
          <span className="font-mono2 absolute left-4 top-4 rounded-[6px] bg-[#ededed] px-2.5 py-1.5 text-[11px] font-medium tracking-[0.14em] text-black">
            LIVE DEMO · THE VIGILA GATE
          </span>
          <span className="font-mono2 absolute bottom-4 left-4 text-[11px] tracking-[1.98px] text-[var(--dim)]">
            EVERY CHANGE RIDES THE BELT. ONLY SAFE ONES PASS.
          </span>
        </div>
        <div className="flex flex-col border-t border-[rgba(255,255,255,0.12)] p-5 sm:p-6 lg:border-l lg:border-t-0">
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]">TRY TO BREAK IT</p>
          <div className="mt-4 grid gap-2">
            <button type="button" disabled={busy}
              onClick={() => run([
                [0, "idle", "warn", "AI agent proposes: add ad pixel to homepage…"],
                [900, "blocked", "bad", "BLOCKED — pixel fires before consent (GDPR Art. 5 & 7)."],
                [1900, "blocked", "dim", "Change bounced back. Consent-gated version suggested."],
                [2900, "passed", "ok", "Gated version merged. Finding stays closed."],
              ])}
              className="flex items-center gap-3 rounded-[6px] border border-[rgba(255,255,255,0.18)] px-4 py-3 text-left text-sm font-medium hover:border-[#a1a1a1]/70 disabled:opacity-50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-[#a1a1a1]/15 text-[#888888]"><I d={P.spark} size={17} /></span>
              AI agent ships a pixel
            </button>
            <button type="button" disabled={busy}
              onClick={() => run([
                [0, "idle", "warn", "Merge request: new landing page, headers untouched…"],
                [900, "blocked", "bad", "BLOCKED — CSP header dropped in the new template."],
                [1900, "blocked", "dim", "Regression test 'csp-present' failed. Deploy held."],
                [2900, "passed", "ok", "Header restored, test green, merge released."],
              ])}
              className="flex items-center gap-3 rounded-[6px] border border-[rgba(255,255,255,0.18)] px-4 py-3 text-left text-sm font-medium hover:border-[#ff6b00]/70 disabled:opacity-50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-white/[0.03] text-[#a1a1a1]"><I d={P.shield} size={17} /></span>
              Merge drops a security header
            </button>
            <button type="button" disabled={busy}
              onClick={() => run([
                [0, "attack", "warn", "Re-attack: probing old flaws — headers, cookies, consent…"],
                [1100, "attack", "dim", "Injection attempt refused by CSP. Session cookie not readable."],
                [2200, "passed", "ok", "All regression tests pass. Nothing reopened."],
                [3200, "passed", "ok", "Proof logged for your next audit or regulator letter."],
              ])}
              className="flex items-center gap-3 rounded-[6px] border border-[rgba(255,255,255,0.18)] px-4 py-3 text-left text-sm font-medium hover:border-white/15 disabled:opacity-50">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[6px] bg-white/[0.03] text-[#ededed]"><I d={P.bug} size={17} /></span>
              Re-attack the fixed site
            </button>
          </div>
          <div className="font-mono2 mt-5 min-h-[132px] rounded-[6px] border border-[rgba(255,255,255,0.12)] bg-[#000000] px-4 py-3 text-[13px] leading-6" aria-live="polite" aria-label="Gate demo log">
            {log.map((l, i) => (
              <p key={`${i}-${l.text}`} className={toneCls[l.tone]}><span className="text-[var(--dim)]">&gt;</span> {l.text}</p>
            ))}
            <p aria-hidden="true"><span className="caret inline-block h-4 w-2 translate-y-0.5 bg-[#ff6b00]" /></p>
          </div>
          <p className="mt-3 text-xs text-[var(--dim)]">Simulation of the monitoring gate included in the Guard and Sentinel plans.</p>
        </div>
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STAY_FIXED_CARDS.map((c) => (
          <article key={c.title} className="rounded-[6px] border border-[rgba(255,255,255,0.14)] bg-[#0a0a0a] p-5">
            <span className="flex h-11 w-11 items-center justify-center rounded-[6px]" style={{ backgroundColor: `${c.color}22`, color: c.color }}>
              <I d={c.icon} size={22} />
            </span>
            <h3 className="font-display mt-4 text-lg font-medium">{c.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{c.text}</p>
          </article>
        ))}
      </div>
    </div>
  );
}


/** "By the numbers" stat cards (second Builder reference pattern, honest VIGILA figures). */
function ByNumbers() {
  const cardCls = "flex h-full flex-col gap-4 rounded-[6px] border border-[rgba(255,255,255,0.12)] bg-[#0a0a0a] p-7";
  const labelCls = "font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]";
  const numCls = "font-display text-6xl font-medium leading-none tracking-[-0.03em] md:text-7xl";
  return (
    <div>
      <p className="font-mono2 inline-flex rounded-full border border-[rgba(255,255,255,0.2)] px-3.5 py-1.5 text-[11px] tracking-[1.98px]">
        BY THE NUMBERS
      </p>
      <h2 className="font-display mt-5 text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">The numbers.</h2>
      <p className="mt-4 max-w-2xl text-[17px] leading-relaxed text-[var(--dim)]">
        A security review that takes weeks is stale the day it lands. VIGILA checks in seconds,
        fixes with senior specialists, and keeps watching — against fine ceilings that are already law.
      </p>
      <div className="mt-10 grid gap-4 md:grid-cols-3">
        <article className={cardCls}>
          <p className={labelCls}>CHECKS IN EVERY FREE SCAN</p>
          <p className={numCls}>45</p>
          <div aria-hidden="true" className="grid w-fit grid-cols-[repeat(16,6px)] gap-[5px]">
            {Array.from({ length: 64 }, (_, i) => (
              <span key={i} className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: i % 4 === 0 ? ["#ededed", "#666666", "#3a3a3a", "#a1a1a1"][(i / 4) % 4] : "rgba(255,255,255,0.16)" }} />
            ))}
          </div>
          <p className="mt-auto text-sm leading-relaxed text-[var(--dim)]">
            Intensive passive checks across encryption, headers, CORS, cookies, trackers, forms, exposed secrets, legal pages and DNS/email anti-spoofing — each with redacted evidence, mapped to its GDPR article.
          </p>
        </article>
        <article className={cardCls}>
          <p className={labelCls}>TIME TO FIRST ANSWER</p>
          <p className={numCls}>&lt;1<span className="text-4xl md:text-5xl"> min</span></p>
          <div className="space-y-2.5" aria-label="Comparison: VIGILA free scan answers in seconds, a manual review takes weeks">
            <div className="flex items-center gap-3">
              <span className="font-mono2 w-16 shrink-0 text-[11px] tracking-wider text-[var(--dim)]">VIGILA</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
                <span className="block h-full w-[6%] rounded-full bg-[#a1a1a1]" />
              </span>
              <span className="font-mono2 w-16 shrink-0 text-right text-[11px] tracking-wider text-[#a1a1a1]">SECONDS</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono2 w-16 shrink-0 text-[11px] tracking-wider text-[var(--dim)]">MANUAL</span>
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
                <span className="block h-full w-full rounded-full bg-[rgba(255,255,255,0.3)]" />
              </span>
              <span className="font-mono2 w-16 shrink-0 text-right text-[11px] tracking-wider text-[var(--dim)]">WEEKS</span>
            </div>
          </div>
          <p className="mt-auto text-sm leading-relaxed text-[var(--dim)]">
            Your score and ranked flaw list land in under a minute. The senior Full Audit & Fix starts from that list, not from a blank page.
          </p>
        </article>
        <article className={cardCls}>
          <p className={labelCls}>GDPR FINE CEILING</p>
          <p className={numCls}>€20M</p>
          <div aria-hidden="true" className="flex flex-wrap gap-[5px]">
            {Array.from({ length: 20 }, (_, i) => (
              <span key={i} className="h-3 w-3 rounded-[3px]"
                style={{ backgroundColor: i === 13 ? "#ff6b00" : "rgba(255,255,255,0.1)" }} />
            ))}
          </div>
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]">1 SQUARE = €1M OF CEILING</p>
          <p className="mt-auto text-sm leading-relaxed text-[var(--dim)]">
            Or 4% of worldwide turnover for consent and data-rights breaches — the statutory maximum, already enforceable today. Not a prediction: a reason to fix first.
          </p>
        </article>
      </div>
    </div>
  );
}


/** Audience: three role cards, honest use-cases, no testimonials. */
function AudienceSection({ onCallback }: { onCallback: () => void }) {
  const cards = [
    {
      label: "FOR FOUNDERS", title: "Launch fast without shipping legal risk.",
      bullets: [
        "AI-builder flaws found and fixed for you",
        "GDPR and consent set up correctly from day one",
        "A clear report you can show investors and clients",
      ],
      cta: "Run free scan", href: "#scanner",
    },
    {
      label: "FOR DEVELOPERS", title: "Security that opens a fix, not a ticket.",
      bullets: [
        "Header, CSP and cookie fixes ready to apply",
        "Re-scan proof that 'done' means proven",
        "Ranked by real risk — no false-positive noise is the process goal",
      ],
      cta: "See terminal", href: "#ssh-terminal",
    },
    {
      label: "FOR CISOS / SECURITY LEADERS", title: "Turn findings into shipped fixes.",
      bullets: [
        "Senior team owns audit, fix and documentation",
        "Continuous monitoring with critical alerts",
        "Board-ready report and GDPR 2027 readiness",
      ],
      cta: "Book callback", href: null,
    },
  ] as const;
  return (
    <section id="audience" aria-label="Who VIGILA is for" className="border-b border-[rgba(255,255,255,0.1)]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">[05] // AUDIENCE</p>
        <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
          Built for builders. <span className="u-accent">Trusted</span> by security.
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-[var(--dim)]">
          No invented testimonials or client claims. Just the three people who usually
          call us — and what each of them gets.
        </p>
        <div className="mt-10 grid gap-px border border-white/10 bg-white/10 lg:grid-cols-3">
          {cards.map((c) => (
            <article key={c.label} className="group flex flex-col bg-black p-6 transition-colors hover:bg-[#0a0a0a] sm:p-7">
              <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">{c.label}</p>
              <h3 className="font-display mt-4 text-2xl leading-tight">{c.title}</h3>
              <ul className="mt-6 flex-1 space-y-3 text-sm leading-relaxed">
                {c.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5">
                    <span className="mt-0.5 shrink-0 text-[#a1a1a1] group-hover:text-[#ff6b00]"><I d={P.check} size={16} /></span>
                    <span className="text-[#ededed]">{b}</span>
                  </li>
                ))}
              </ul>
              {c.href ? (
                <a href={c.href} className="mt-8 inline-flex items-center gap-2 font-medium text-[#ededed] underline-offset-4 hover:underline">
                  {c.cta}
                  <span aria-hidden="true" className="text-[#ff6b00] transition-transform duration-300 group-hover:translate-x-1">→</span>
                </a>
              ) : (
                <button type="button" onClick={onCallback} className="mt-8 inline-flex items-center gap-2 self-start font-medium text-[#ededed] underline-offset-4 hover:underline">
                  {c.cta}
                  <span aria-hidden="true" className="text-[#ff6b00] transition-transform duration-300 group-hover:translate-x-1">→</span>
                </button>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}


/** Example findings table for Deep Dive, ranked by real risk. */
function FindingsTable() {
  const rows = [
    { sev: "CRITICAL", title: "Trackers fire before consent", gdpr: "GDPR Art. 5 & 7", fix: "Consent gate blocks every tracker until acceptance" },
    { sev: "HIGH", title: "Content-Security-Policy missing", gdpr: "GDPR Art. 32", fix: "Restrictive CSP deployed, foreign scripts refused" },
    { sev: "HIGH", title: "Privacy policy not found", gdpr: "GDPR Art. 13–14", fix: "Real legal pages matched to what the site does" },
    { sev: "MEDIUM", title: "Session cookies without full flags", gdpr: "GDPR Art. 32", fix: "Secure, HttpOnly and SameSite on every session cookie" },
    { sev: "MEDIUM", title: "HSTS missing", gdpr: "GDPR Art. 32", fix: "Browsers forced to HTTPS for a full year" },
  ];
  return (
    <div className="overflow-hidden rounded-[6px] border border-white/10 bg-black">
      <div className="flex items-center justify-between border-b border-white/10 px-5 py-3.5">
        <span className="font-mono2 text-[11px] tracking-[1.98px] text-[#a1a1a1]">EXAMPLE REPORT — YOURSITE.COM</span>
        <span className="font-mono2 text-xs text-[#ff6b00]">52/100 · D</span>
      </div>
      <ul className="divide-y divide-white/[0.07]">
        {rows.map((r) => (
          <li key={r.title} className="px-5 py-4">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className={`font-mono2 rounded border px-1.5 py-0.5 text-[10px] tracking-[1px] ${r.sev === "CRITICAL" ? "border-[#ff6b00]/40 text-[#ff6b00]" : "border-white/15 text-[#a1a1a1]"}`}>{r.sev}</span>
              <span className="font-medium text-[#ededed]">{r.title}</span>
              <span className="font-mono2 ml-auto text-[11px] text-[#666666]">{r.gdpr}</span>
            </div>
            <p className="mt-1.5 flex gap-2 text-sm text-[var(--dim)]">
              <span className="mt-0.5 shrink-0 text-[#a1a1a1]"><I d={P.check} size={14} /></span>{r.fix}
            </p>
          </li>
        ))}
      </ul>
      <p className="font-mono2 border-t border-white/10 px-5 py-3 text-[11px] tracking-[1px] text-[#666666]">EXAMPLE OUTPUT — YOUR SCAN RUNS FREE ABOVE</p>
    </div>
  );
}

/** Benchmark hero panel: canvas scene + image + gradient, honest break-cost comparison.
    No unverified API/coverage claims — only our prices, the free scan, and statutory ceilings. */
function Benchmark() {
  const [view, setView] = useState<"cost" | "time">("cost");
  const rows = view === "cost"
    ? [
        { label: "VIGILA FREE SCAN", value: "€0", width: 3, color: "#a1a1a1" },
        { label: "GUARD / MONTH — FIXES INCLUDED", value: "€990", width: 16, color: "#ff6b00" },
        { label: "FULL AUDIT & FIX, ONE-TIME", value: "from €2,490", width: 24, color: "#a1a1a1" },
        { label: "WEAK-SECURITY FINE CEILING", value: "€10M", width: 72, color: "#666666" },
        { label: "CONSENT FINE CEILING", value: "€20M", width: 100, color: "#ededed" },
      ]
    : [
        { label: "FREE SCAN ANSWER", value: "<1 MIN", width: 4, color: "#a1a1a1" },
        { label: "FULL AUDIT & FIX", value: "DAYS", width: 26, color: "#ededed" },
        { label: "MANUAL SECURITY REVIEW", value: "WEEKS", width: 68, color: "#a1a1a1" },
        { label: "REGULATOR PROCESS", value: "MONTHS+", width: 100, color: "#666666" },
      ];
  return (
    <div className="relative overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.16)]">
      <img {...exposedImage} alt="" aria-hidden="true" loading="lazy" decoding="async"
        sizes="(min-width: 1200px) 1120px, calc(100vw - 40px)"
        className="absolute inset-0 h-full w-full object-cover opacity-25" />
      <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-br from-[#000000] via-[#000000]/88 to-[#0a0a0a]/70" />
      <div aria-hidden="true" className="absolute inset-0 opacity-50 [mask-image:linear-gradient(180deg,transparent_30%,black_100%)]">
        <IsoScene />
      </div>
      <div className="relative grid gap-10 p-6 sm:p-10 lg:grid-cols-[0.9fr_1.1fr] lg:p-12">
        <div>
          <p className="font-mono2 flex items-center gap-2.5 text-[11px] tracking-[1.98px] text-[var(--dim)]">
            <span className="h-2.5 w-2.5 rounded-full bg-[#a1a1a1]" /> BENCHMARK · BREAK-COST
          </p>
          <h2 className="font-display mt-5 text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
            Senior work, priced against the cost of a <span className="u-red">break-in</span>.
          </h2>
          <p className="mt-4 max-w-md leading-relaxed text-[var(--dim)]">
            No invented coverage numbers, no mystery APIs. VIGILA is a high-ticket, done-for-you
            service — the comparison is what senior cover costs next to the statutory ceilings already written into GDPR.
          </p>
          <div className="mt-7 inline-flex rounded-[6px] border border-[rgba(255,255,255,0.22)] bg-[#0a0a0a]/85 p-1" role="group" aria-label="Benchmark view">
            {(["cost", "time"] as const).map((v) => (
              <button key={v} type="button" onClick={() => setView(v)} aria-pressed={view === v}
                className={`font-mono2 rounded-[6px] px-4 py-2 text-xs tracking-[0.14em] ${view === v ? "bg-[#ededed] font-medium text-black" : "text-[var(--dim)]"}`}>
                {v.toUpperCase()}
              </button>
            ))}
          </div>
          <p className="font-mono2 mt-6 text-[11px] leading-relaxed tracking-[0.12em] text-[var(--dim)]">
            BAR WIDTHS ARE ILLUSTRATIVE (LOG SCALE). PRICES EXCLUDE VAT. CEILINGS ARE STATUTORY MAXIMUMS, NOT PREDICTIONS.
          </p>
        </div>
        <div className="self-center rounded-[6px] border border-[rgba(255,255,255,0.16)] bg-[#0a0a0a]/92 p-6 backdrop-blur sm:p-7">
          <p className="font-mono2 flex items-center justify-between text-[11px] tracking-[1.98px] text-[var(--dim)]">
            <span>{view === "cost" ? "WHAT IT COSTS" : "HOW LONG IT TAKES"}</span>
            <span className="flex items-center gap-2"><span className="pulse-dot h-2 w-2 rounded-full bg-[#a1a1a1]" /> HONEST NUMBERS</span>
          </p>
          <ul className="mt-6 space-y-5">
            {rows.map((r) => (
              <li key={r.label}>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]">{r.label}</span>
                  <span className="font-display text-xl font-medium" style={{ color: r.color }}>{r.value}</span>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
                  <div className="h-full rounded-full transition-all duration-700" style={{ width: `${r.width}%`, backgroundColor: r.color }} />
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-7 flex flex-wrap gap-3 border-t border-[rgba(255,255,255,0.1)] pt-5">
            <a href="#scanner" className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
              Start at €0 — free scan <I d={P.arrow} size={16} />
            </a>
            <a href="#/pricing" className="flex items-center gap-2 rounded-[6px] border border-[rgba(255,255,255,0.28)] px-5 py-3 text-sm font-medium hover:border-[#ff6b00]/60">
              See plans
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/** Get-started CTA banner: canvas scene + gradient, internal CTAs only (scan / callback). */

/** Dark + orange monochrome ASCII behind content. Grey steps are
 *  wide and clean (delineated, never muddy): each tone reads as its
 *  own level instead of one washed-out smear. */
const VIGILA_ASCII_PALETTE = ["#4d4d4d", "#7d7d7d", "#b8b8b8", "#ff6b00", "#ff9e45", "#ededed"];

/** performative-ui AsciiHero, faded: radial mask, bottom fade, low base opacity, soft orange spotlight.
 *  Touch drag forwards to the spotlight without blocking scroll (passive, pointer-events none). */
function VigilaAscii({ className = "" }: { className?: string }) {
  const reduce = useReducedMotion();
  const wrapRef = useRef<HTMLDivElement>(null);
  // Touch drag forwards to the spotlight without blocking scroll.
  // Idle orbit: with no real pointer for 2.5s the spotlight keeps
  // gliding on its own (mobile + desktop, no interaction needed), so
  // the ASCII is always visibly alive. ~30fps, pauses offscreen /
  // hidden tab, off entirely with reduced motion. Real input always
  // wins instantly; synthetic events are marked untrusted and ignored
  // by the activity tracker.
  useEffect(() => {
    if (reduce) return;
    let lastReal = 0;
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) {
        lastReal = performance.now();
        window.dispatchEvent(new MouseEvent("mousemove", { clientX: t.clientX, clientY: t.clientY }));
      }
    };
    const onMouse = (e: MouseEvent) => { if (e.isTrusted) lastReal = performance.now(); };
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("mousemove", onMouse, { passive: true });

    let raf = 0;
    let visible = true;
    let lastFrame = 0;
    const orbit = (now: number) => {
      raf = requestAnimationFrame(orbit);
      if (!visible || document.hidden || now - lastFrame < 33) return;
      lastFrame = now;
      if (now - lastReal < 2500) return;
      const el = wrapRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;
      const t = now / 1000;
      const x = r.left + r.width * (0.5 + 0.34 * Math.sin(t * 0.32));
      const y = r.top + r.height * (0.38 + 0.2 * Math.sin(t * 0.47 + 1.3));
      window.dispatchEvent(new MouseEvent("mousemove", { clientX: x, clientY: y }));
    };
    raf = requestAnimationFrame(orbit);
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => { visible = e.isIntersecting; }),
      { threshold: 0.02 },
    );
    if (wrapRef.current) io.observe(wrapRef.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("mousemove", onMouse);
    };
  }, [reduce]);
  return (
    <div ref={wrapRef} aria-hidden="true" className="pointer-events-none absolute inset-0">
      {/* Mask on the canvas layer only: the fade wash below stays
          unmasked, otherwise the mask would erase the very gradient
          that hides the section seam. */}
      <div className={`absolute inset-0 ${className}`}>
        <AsciiHero
          variant="bare"
          colorful
          palette={VIGILA_ASCII_PALETTE}
          baseOpacity={0.26}
          spotlightOpacity={reduce ? 0.26 : 0.92}
          spotlightRadius={10}
          frameMs={33}
          style={{ position: "absolute", inset: 0 }}
        />
      </div>
      <div className="ascii-fade-bottom absolute inset-0" />
    </div>
  );
}

/** Mid-landing malware-scanner panel: the Circuit Flash motion component
 *  (moved out of the hero) as scanners that track the cursor/touch —
 *  signal traces run toward the pointer, points flip to [BLOCKED].
 *  Canvas recreation of the React Bits Pro component (registry is
 *  license-key gated) with Sergut's exact configuration. */
function CircuitScannerSection() {
  return (
    <section aria-label="Scanners that follow the malware" className="border-b border-[rgba(255,255,255,0.1)]">
      <div className="shell section-pad">
        <div className="relative flex min-h-[480px] items-center overflow-hidden border border-white/10 bg-[#050505] sm:min-h-[540px]">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-90">
            <CircuitFlash
              colors={["#ff6b00", "#ff9e45"]}
              scale={1.85}
              drift={2.45}
              brightness={0.9000000000000001}
              twinkle={2.4000000000000004}
              signals={3.25}
              traceLength={21}
              labels={11}
              target={[0.62, 0.65]}
              focus={2.6500000000000004}
              glow={2.6500000000000004}
              grain={0.75}
              speed={2.5500000000000003}
              seed={8}
              followPointer
            />
          </div>
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.86)_0%,rgba(0,0,0,0.58)_52%,transparent_84%)]" />
          <div className="relative z-[2] max-w-xl p-8 sm:p-12">
            <p className="font-mono2 flex items-center gap-2.5 text-[11px] tracking-[1.98px] text-[#ff6b00]">
              <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b00]" /> MALWARE TRACKING, LIVE
            </p>
            <h2 className="font-display mt-5 text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
              Malware follows your visitors. Our scanners <span className="u-accent">follow the malware</span>.
            </h2>
            <p className="mt-4 leading-relaxed text-[var(--dim)]">
              Move your cursor — or drag a finger — across the panel: the traces converge on it like a scanner locking onto a threat. That is the watch we keep on your site: every signal tracked, every hostile one blocked and explained.
            </p>
            <p className="font-mono2 mt-5 flex flex-wrap gap-2 text-[11px] tracking-[1.98px]">
              <span className="border border-[#ff6b00]/50 px-2.5 py-1 text-[#ff9e45]">[SCAN] TRACKING</span>
              <span className="border border-white/20 px-2.5 py-1 text-[#ededed]">[BLOCKED] ON CONTACT</span>
            </p>
            <a href="#scanner" className="mt-7 inline-flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
              <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Free scan <I d={P.arrow} size={16} />
            </a>
          </div>
          <p aria-hidden="true" className="font-mono2 absolute bottom-4 right-5 z-[2] hidden text-[11px] tracking-[1.98px] text-[#a1a1a1] sm:block">
            MOVE YOUR CURSOR — THE SCANNERS FOLLOW
          </p>
        </div>
      </div>
    </section>
  );
}

/** Scan. Fix. Monitor. — Zro-style timeline rows with honest "Kept:" lines. */
const SCAN_TIMELINE = [
  { icon: P.globe, label: "Scan", text: "45 passive checks on your site and DNS.", kept: "The scan result (domain, score, findings) so your report exists. No page content beyond the public homepage response." },
  { icon: P.database, label: "Findings", text: "Score free. A specialist explains every finding.", kept: "Findings tied to the scan. Contact details only if you send the form, with your consent." },
  { icon: P.cpu, label: "Fix", text: "We fix everything, with your approval. Re-scan proves it.", kept: "Before/after reports for your records. Access you grant us is least-privilege and revoked when the job ends." },
  { icon: P.lock, label: "Monitoring", text: "Continuous checks. You hear it first.", kept: "Score history and alerts. Your data is never sold and never used to train models." },
];

function HowItWorks({ onRequest }: { onRequest: () => void }) {
  const reduce = useReducedMotion();
  return (
    <div className="grid items-start gap-12 lg:grid-cols-[0.82fr_1.18fr] lg:gap-20">
      <div className="lg:sticky lg:top-28">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]"><DecryptText text="03 · VIGILA FIX" /></p>
        <h2 className="font-display mt-5 text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">Scan. Fix. Monitor.</h2>
        <p className="mt-5 max-w-md text-lg leading-relaxed text-[var(--dim)]">One accountable path from first signal to documented proof.</p>
      </div>
      <ol className="relative border border-white/10 bg-[#0a0a0a] px-6 py-4 sm:px-10">
        <span aria-hidden="true" className="absolute bottom-8 left-[47px] top-8 hidden w-px bg-white/10 sm:block" />
        {SCAN_TIMELINE.map((step, i) => (
          <motion.li key={step.label}
            initial={reduce ? false : { y: 14 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "0px", amount: 0.08 }}
            transition={{ duration: 0.4, delay: i * 0.06, ease: "easeOut" }}
            className={`relative grid grid-cols-[16px_minmax(0,1fr)] gap-5 py-[17.6px] ${i > 0 ? "border-t border-[#1a1a1a]" : ""}`}>
            <span className="relative z-[1] mt-[2.4px] flex h-4 w-4 items-center justify-center bg-[#0a0a0a] text-[#a1a1a1] shadow-[0_0_0_5.6px_#0a0a0a]">
              <I d={step.icon} size={16} />
            </span>
            <div>
              <h3 className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#a1a1a1]">
                <span className="text-[#ff6b00]">[{String(i + 1).padStart(2, "0")}]</span> {step.label}
              </h3>
              <p className="mt-[6.4px] text-sm leading-[1.55] text-[#ededed]">{step.text}</p>
            </div>
          </motion.li>
        ))}
        <li className="flex flex-wrap items-center gap-4 border-t border-[#1a1a1a] py-6">
          <button type="button" onClick={onRequest}
            className="flex items-center gap-2 bg-[#ededed] px-6 py-3.5 font-medium text-black">
            Request audit + fix <I d={P.arrow} size={16} />
          </button>
          <a href="#scanner" className="font-medium text-[var(--text)] hover:text-[#a1a1a1]">Free scan →</a>
        </li>
      </ol>
    </div>
  );
}

/* CodeRabbit layout pattern, original VIGILA workflow: five numbered
 * panels, one expanded. Auto-advances in view; click, focus or hover
 * takes control. No reference copy, names or product claims. */
const WORKFLOW_STAGES = [
  {
    id: "scan", label: "Scan", title: "Scan every public surface.",
    text: "45 passive checks across your site, cookies, trackers, forms, legal pages and DNS.",
    lines: ["HTTPS / TLS", "CSP · HSTS · cookies", "Trackers before consent", "SPF · DMARC · CAA"],
    href: "#scanner", cta: "Run free scan",
  },
  {
    id: "prioritize", label: "Prioritize", title: "Risk first. Noise last.",
    text: "Findings ranked by severity and GDPR exposure, so the expensive problems surface first.",
    lines: ["Critical → low", "Art. 32 · Tier 1", "Art. 5 & 7 · Tier 2", "Fine ceiling calculated"],
    href: "#gdpr", cta: "See fine exposure",
  },
  {
    id: "explain", label: "Explain", title: "Plain English. No theatre.",
    text: "A specialist explains what each finding means, what it can cost, and what happens next.",
    lines: ["Score + grade", "Locked findings opened", "Business impact", "Fix order agreed"],
    href: "#/contact", cta: "Talk to a specialist",
  },
  {
    id: "fix", label: "Fix", title: "Senior hands. Your approval.",
    text: "We apply the fixes, document every change, and leave access least-privilege.",
    lines: ["Headers hardened", "Consent gate enforced", "Secrets removed", "Legal pages corrected"],
    href: "#/about", cta: "Meet the team",
  },
  {
    id: "verify", label: "Verify", title: "Proof, then monitoring.",
    text: "A re-scan proves the before/after. Continuous checks catch the next regression early.",
    lines: ["Before / after report", "Score history", "New tracker alerts", "Certificate warnings"],
    href: "#/pricing", cta: "See cover",
  },
] as const;

function WorkflowStrip() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => setInView(e.isIntersecting)),
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (reduce || paused || !inView) return;
    const iv = setInterval(() => setActive((v) => (v + 1) % WORKFLOW_STAGES.length), 4200);
    return () => clearInterval(iv);
  }, [reduce, paused, inView]);

  return (
    <section aria-label="How VIGILA works, in five stages" className="bg-[#000000]">
      <div className="shell py-10 lg:py-14">
        <div
          ref={ref}
          className="flex flex-col overflow-hidden rounded-[6px] border border-white/10 bg-black lg:h-[430px] lg:flex-row"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
        >
          {WORKFLOW_STAGES.map((stage, i) => {
            const open = active === i;
            return (
              <article
                key={stage.id}
                className={`workflow-panel relative min-w-0 border-white/10 ${i > 0 ? "border-t lg:border-l lg:border-t-0" : ""} ${open ? "bg-[#111111]" : "bg-black hover:bg-[#0d0d0d]"}`}
                style={{ flexGrow: open ? 3.05 : 0.82, flexBasis: 0 }}
              >
                <button
                  type="button"
                  aria-expanded={open}
                  aria-controls={`workflow-${stage.id}`}
                  onClick={() => setActive(i)}
                  className="flex min-h-16 w-full items-center gap-3 px-5 py-4 text-left lg:min-h-[72px] lg:px-6"
                >
                  <span className={`font-mono2 text-xs ${open ? "text-[#ff6b00]" : "text-[#666666]"}`}>
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <span className={`whitespace-nowrap text-[13px] font-medium lg:text-sm ${open ? "text-[#ededed]" : "text-[#a1a1a1]"}`}>
                    {stage.label}
                  </span>
                  {open && <span className="ml-auto hidden text-[#ff6b00] sm:block"><I d={P.arrow} size={17} /></span>}
                </button>
                <div
                  id={`workflow-${stage.id}`}
                  aria-hidden={!open}
                  className={`workflow-panel-content overflow-hidden px-5 lg:px-6 ${open ? "max-h-[620px] translate-y-0 pb-7 opacity-100 lg:max-h-none" : "pointer-events-none max-h-0 translate-y-3 opacity-0 lg:absolute lg:inset-x-0 lg:top-[72px]"}`}
                >
                  <h2 className="font-display max-w-xl text-[30px] leading-[1.08] md:text-[40px]">{stage.title}</h2>
                  <p className="mt-4 max-w-xl leading-relaxed text-[var(--dim)]">{stage.text}</p>
                  <ul className="mt-7 grid max-w-xl gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
                    {stage.lines.map((line) => (
                      <li key={line} className="font-mono2 bg-black px-4 py-3 text-[11px] uppercase tracking-[0.12em] text-[#c9c9c9]">
                        <span className="mr-2 text-[#ff6b00]">✓</span>{line}
                      </li>
                    ))}
                  </ul>
                  <a href={stage.href} tabIndex={open ? undefined : -1} className="mt-6 inline-flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                    {stage.cta} <I d={P.arrow} size={15} />
                  </a>
                </div>
                {open && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[2px] bg-[#ff6b00]" />}
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

const TRUST_PRINCIPLES = [
  "Passive checks, nothing installed",
  "Changes only with your written approval",
  "Data never sold, never used for training",
];

/** Compliance cards (reference layout: 64px mark, title, one short line).
 *  GDPR wording from the reference; ISO 27001 as readiness/standards
 *  only — no certification is claimed. Marks are drawn in-house. */
function ComplianceCards() {
  const reduce = useReducedMotion();
  const cards = [
    {
      title: "GDPR-compliant",
      text: "Comply with the European Union's General Data Protection Regulation — consent, transparency and security, documented.",
      mark: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <path d="M32 4l20 7v16c0 14.5-8.4 25.4-20 31C20.4 52.4 12 41.5 12 27V11l20-7z" stroke="#ff6b00" strokeWidth="2" strokeLinejoin="round" />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
            return <circle key={i} cx={32 + Math.cos(a) * 11} cy={29 + Math.sin(a) * 11} r="1.7" fill="#ededed" />;
          })}
          <path d="M26.5 29.5l4 4 7.5-8" stroke="#ff6b00" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ),
    },
    {
      title: "ISO 27001-ready data centers",
      text: "Controls aligned to ISO/IEC 27001 standards for data-center operations. Readiness — not a certification claim.",
      mark: (
        <svg width="64" height="64" viewBox="0 0 64 64" fill="none" aria-hidden="true">
          <rect x="10" y="8" width="44" height="15" rx="3" stroke="#ededed" strokeWidth="2" />
          <rect x="10" y="27" width="44" height="15" rx="3" stroke="#ededed" strokeWidth="2" />
          <rect x="10" y="46" width="44" height="10" rx="3" stroke="rgba(255,255,255,0.35)" strokeWidth="2" />
          <circle cx="18" cy="15.5" r="2.2" fill="#ff6b00" />
          <circle cx="18" cy="34.5" r="2.2" fill="#ff6b00" />
          <path d="M27 15.5h19M27 34.5h19" stroke="rgba(255,255,255,0.45)" strokeWidth="2" strokeLinecap="round" />
        </svg>
      ),
    },
  ];
  return (
    <div className="mt-12 grid overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.1)] bg-[#0d0d0d] md:grid-cols-2">
      {cards.map((card, i) => (
        <motion.article key={card.title}
          initial={reduce ? false : { y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px", amount: 0.2 }}
          transition={{ duration: 0.5, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
          className={`flex flex-col px-6 py-8 sm:p-10 ${i > 0 ? "border-t border-[rgba(255,255,255,0.1)] md:border-l md:border-t-0" : ""}`}>
          {card.mark}
          <h3 className="font-display mt-6 text-[22px] font-medium leading-[1.2] tracking-[-0.01em] text-[#ededed] sm:text-2xl">{card.title}</h3>
          <p className="mt-2 max-w-md text-[15px] leading-[1.5] text-[#a8a8a8]">{card.text}</p>
        </motion.article>
      ))}
    </div>
  );
}

/** Signal wall (reference layout.builder__34): scrolling card columns
 *  over dashed guides. Cards are real checks from the free scanner —
 *  finding, consequence, GDPR article — never invented testimonials.
 *  Desktop: 4 columns alternating down/up (42/48/38/34s, 680px).
 *  Mobile: 2 merged columns (84s down / 76s up, 860px). */
function SignalWall() {
  const [paused, setPaused] = useState(false);
  type Signal = { text: string; name: string; handle: string; icon: string; hot?: boolean };
  const columns: Signal[][] = [
    [
      { text: "Trackers fire before consent. Data flows to third parties before the visitor can choose.", name: "Consent gate", handle: "GDPR Art. 5 & 7", icon: P.eye, hot: true },
      { text: "No Content-Security-Policy. If code gets injected, nothing limits which scripts can run.", name: "CSP missing", handle: "GDPR Art. 32", icon: P.shield },
      { text: "Privacy policy not found. Visitors cannot tell who processes their data, or why.", name: "Legal pages", handle: "GDPR Art. 13–14", icon: P.file },
      { text: "Session cookies without Secure, HttpOnly and SameSite. Sessions can be stolen or abused cross-site.", name: "Cookie flags", handle: "GDPR Art. 32", icon: P.lock },
    ],
    [
      { text: "HSTS missing. An attacker on the network can push visitors onto the unencrypted version of your site.", name: "HSTS", handle: "GDPR Art. 32", icon: P.globe },
      { text: "CORS reflects any origin, with credentials. A foreign site could read a logged-in user's account data.", name: "CORS open", handle: "GDPR Art. 32", icon: P.alert, hot: true },
      { text: "A form submits over plain HTTP. Everything typed there — passwords included — travels in clear text.", name: "Insecure form", handle: "GDPR Art. 32", icon: P.alert, hot: true },
      { text: "Third-party scripts without integrity checks. If that provider is compromised, its code runs on your site.", name: "No SRI", handle: "GDPR Art. 32", icon: P.bug },
      { text: "Outdated JavaScript libraries, fingerprinted from the homepage. Attackers scan for these automatically.", name: "Old libraries", handle: "GDPR Art. 32", icon: P.cpu },
    ],
    [
      { text: "Clickjacking is possible. Other sites can frame your pages and trick visitors into hidden clicks.", name: "Frame guard", handle: "GDPR Art. 32", icon: P.eye },
      { text: "Your server announces its exact software version. Attackers know precisely which known flaws to try.", name: "Version leak", handle: "GDPR Art. 32", icon: P.scan },
      { text: "Embedded iframes without a sandbox can navigate your page, open popups and track visitors.", name: "Embed sandbox", handle: "GDPR Art. 32", icon: P.globe },
      { text: "Full URLs leak to third-party sites through the referrer — query strings can carry personal data.", name: "Referrer leak", handle: "GDPR Art. 5", icon: P.eye },
    ],
    [
      { text: "Cookies and trackers are set, but no consent tool is detected. Rejecting must be as easy as accepting.", name: "Consent tool", handle: "GDPR Art. 7", icon: P.cookie },
      { text: "www and apex both serve the site. Consent, cookies and fixes split across two hosts.", name: "Canonical host", handle: "GDPR Art. 32", icon: P.globe },
      { text: "A page that sets cookies is shared-cacheable. A personalised response can be served to the next visitor.", name: "Cache rules", handle: "GDPR Art. 32", icon: P.database },
      { text: "TRACE and other dangerous HTTP methods are advertised on the homepage. They echo headers back.", name: "HTTP methods", handle: "GDPR Art. 32", icon: P.wrench },
    ],
  ];
  const card = (s: Signal) => (
    <article key={s.name} className="mb-3 rounded-[12px] border border-white/[0.06] bg-[#101010] p-4 sm:p-5">
      <p className="text-[15px] leading-[1.5] text-[#a8a8a8]">{s.text}</p>
      <div className="mt-5 flex items-center gap-2.5 sm:gap-3">
        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border ${s.hot ? "border-[#ff6b00]/50 text-[#ff6b00]" : "border-white/15 text-[#a1a1a1]"}`}>
          <I d={s.icon} size={17} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium leading-[1.55] text-[#ededed]">{s.name}</span>
          <span className="block text-[13px] leading-[1.5] text-[#737373]">{s.handle}</span>
        </span>
        <span aria-hidden="true" className={`hidden h-1.5 w-1.5 shrink-0 rounded-full sm:block ${s.hot ? "bg-[#ff6b00]" : "bg-[#737373]"}`} />
      </div>
    </article>
  );
  const column = (signals: Signal[], dir: "down" | "up", seconds: number, key: string) => (
    <div key={key} className="min-w-0 flex-1 overflow-hidden">
      <div className={`signal-track signal-track--${dir}`} style={{ animationDuration: `${seconds}s` }}>
        <div>{signals.map(card)}</div>
        <div className="signal-dup" aria-hidden="true">{signals.map(card)}</div>
      </div>
    </div>
  );
  const mobile = [[...columns[0]!, ...columns[1]!], [...columns[2]!, ...columns[3]!]];
  return (
    <div className="mt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#ff6b00]">Signal wall</p>
          <h3 className="font-display mt-3 text-2xl font-medium leading-tight sm:text-3xl">The flaws we keep finding.</h3>
          <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-[var(--dim)]">
            Every card is a real check in the free scan. Run it and see which ones your site triggers.
          </p>
        </div>
        <button type="button" onClick={() => setPaused((v) => !v)} aria-pressed={paused}
          className="font-mono2 flex items-center gap-2.5 rounded-[6px] border border-white/15 px-4 py-2.5 text-[11px] tracking-[0.14em] text-[#ededed] hover:border-[#ff6b00]/60">
          {paused ? (
            <span aria-hidden="true" className="block h-0 w-0 border-y-[5px] border-l-[8px] border-y-transparent border-l-[#ff6b00]" />
          ) : (
            <span aria-hidden="true" className="flex gap-[3px]">
              <span className="block h-[10px] w-[3px] bg-[#ff6b00]" />
              <span className="block h-[10px] w-[3px] bg-[#ff6b00]" />
            </span>
          )}
          {paused ? "RESUME WALL" : "PAUSE WALL"}
        </button>
      </div>
      <div className={`signal-wall mt-8 h-[860px] overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.1)] px-3 sm:px-10 lg:h-[680px] ${paused ? "signal-wall--paused" : ""}`}>
        <div className="flex h-full gap-3 lg:hidden">
          {column(mobile[0]!, "down", 84, "m0")}
          {column(mobile[1]!, "up", 76, "m1")}
        </div>
        <div className="hidden h-full gap-3 lg:flex">
          {column(columns[0]!, "down", 42, "d0")}
          {column(columns[1]!, "up", 48, "d1")}
          {column(columns[2]!, "down", 38, "d2")}
          {column(columns[3]!, "up", 34, "d3")}
        </div>
      </div>
    </div>
  );
}

/** Security & Trust, two columns. Readiness only — no invented certification. */
function TrustSection({ onCallback }: { onCallback: () => void }) {
  const reduce = useReducedMotion();
  const col = {
    hidden: reduce ? {} : { y: 28 },
    show: (d: number) => ({ opacity: 1, y: 0, transition: { duration: 0.55, delay: d, ease: [0.22, 1, 0.36, 1] as const } }),
  };
  return (
    <>
    <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
      <motion.div variants={col} custom={0} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px", amount: 0.08 }}>
        <p className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#ff6b00]">VIGILA TRUST</p>
        <h2 className="font-display mt-5 text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">Trust, documented.</h2>
        <p className="mt-5 max-w-lg text-lg leading-relaxed text-[var(--dim)]">
          Passive scan. Fixes only with your approval. Proof by re-scan.
        </p>
        <p className="mt-4 max-w-lg leading-relaxed text-[var(--dim)]">
          Readiness only — never fake SOC 2 or HIPAA badges.
        </p>
        <button type="button" onClick={onCallback}
          className="mt-8 flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
          Request documents <I d={P.arrow} size={16} />
        </button>
      </motion.div>
      <motion.div variants={col} custom={0.15} initial="hidden" whileInView="show" viewport={{ once: true, margin: "0px", amount: 0.08 }}
        className="rounded-[6px] border border-[rgba(255,255,255,0.14)] bg-[#0a0a0a] p-6  sm:p-7">
        <div className="flex flex-wrap gap-5">
          {[
            ["SOC 2", "READINESS"],
            ["GDPR", "READINESS"],
            ["HIPAA", "READINESS"],
          ].map(([name, tag]) => (
            <div key={name} className="flex items-center gap-2.5">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[rgba(255,255,255,0.25)] text-[#a1a1a1]">
                <I d={P.shield} size={20} />
              </span>
              <span>
                <span className="block text-sm font-medium leading-tight">{name}</span>
                <span className="font-mono2 block text-[10px] tracking-[0.14em] text-[#a1a1a1]">{tag}</span>
              </span>
            </div>
          ))}
        </div>
        <div className="my-6 h-px bg-[rgba(255,255,255,0.12)]" aria-hidden="true" />
        <ul className="space-y-3.5">
          {TRUST_PRINCIPLES.map((item, i) => (
            <motion.li key={item}
              initial={reduce ? false : { x: 18 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "0px", amount: 0.08 }}
              transition={{ duration: 0.4, delay: i * 0.07, ease: "easeOut" }}
              className="flex items-start gap-3 text-sm leading-relaxed">
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#a1a1a1] text-black">
                <I d={P.check} size={12} />
              </span>
              {item}
            </motion.li>
          ))}
        </ul>
        <p className="mt-6 text-[13px] leading-relaxed text-[var(--dim)]">
          Readiness is not a certification.
        </p>
      </motion.div>
    </div>
    {/* Grid Rise panel: original canvas recreation (React Bits Pro
        registry is license-key gated) with Sergut's exact configuration.
        The rising field is the scanner's view: every block a surface,
        the orange peaks the findings that need a fix. */}
    <div className="relative mt-12 flex min-h-[400px] items-center overflow-hidden rounded-[6px] border border-white/10 bg-[#0a0a0a] sm:min-h-[460px]">
      <GridRise
        className={"jih"}
        cellSize={0.094}
        gap={0.11}
        rounding={0}
        lift={0.18}
        liftRadius={1.2}
        amplitude={0.055}
        speed={0}
        drift={0.11}
        ease={0.16}
        pressDepth={0.075}
        accentStrength={1}
        shadow={1.9500000000000002}
        relief={0.65}
        zoom={6}
        orbit={31}
        distance={2.42}
        altitude={1.6600000000000001}
        dpr={1.05}
        maxFps={92}
        accent={"#3a3a3a"}
        peakColor={"#ff6b00"}
        background={"#0a0a0a"}
        color={"#000000"}
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.82)_0%,rgba(0,0,0,0.52)_54%,transparent_86%)]" />
      <div className="relative z-[2] max-w-xl p-8 sm:p-12">
        <p className="font-mono2 flex items-center gap-2.5 text-[11px] tracking-[1.98px] text-[#ff6b00]">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ff6b00]" /> THE SCANNER'S VIEW
        </p>
        <h3 className="font-display mt-5 text-[30px] leading-[1.08] md:text-[40px]">
          Every surface, raised. The <span className="u-accent">peaks</span> are your findings.
        </h3>
        <p className="mt-4 leading-relaxed text-[#c9c9c9]">
          Move across the field — the blocks rise where you point, like our checks probing your site. What stands tallest and burns orange is what we fix first, with your approval, then prove by re-scan.
        </p>
        <a href="#scanner" className="mt-7 inline-flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
          <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Free scan <I d={P.arrow} size={16} />
        </a>
      </div>
      <p aria-hidden="true" className="font-mono2 absolute bottom-4 right-5 z-[2] hidden text-[11px] tracking-[1.98px] text-[#a1a1a1] sm:block">
        MOVE TO RAISE · PRESS TO PUSH DOWN
      </p>
    </div>
    <ComplianceCards />
    <SignalWall />
    </>
  );
}

/** Final Contact hero: one CTA, word-stagger title, exact wings static, parallax backdrop. */
function ContactHero({ onCallback }: { onCallback: () => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [-40, 40]);
  const words: Array<{ text: string; mark?: boolean }> = [
    { text: "Scan" }, { text: "free" }, { text: "with" }, { text: "VIGILA.", mark: true },
  ];
  return (
    <div ref={ref} className="relative overflow-hidden rounded-[6px] border border-[rgba(255,255,255,0.14)] bg-[#0a0a0a]">
      <motion.img {...shieldImage} alt="" aria-hidden="true" loading="lazy" decoding="async"
        sizes="(min-width: 1200px) 1120px, calc(100vw - 40px)" style={{ y: bgY }}
        className="absolute inset-0 h-[115%] w-full object-cover opacity-25" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/70 to-black/10" aria-hidden="true" />
      <div className="relative px-6 py-12 sm:px-12 lg:py-16">
        <p className="font-mono2 inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-[11px] tracking-[1.98px] text-[#ededed]">
          <span className="h-2 w-2 rounded-full bg-[#ededed]" /> CONTACT
        </p>
        <h2 className="font-display mt-6 max-w-3xl text-4xl leading-[1.05] tracking-[-0.03em] sm:text-5xl lg:text-6xl">
          {words.map((w, i) => (
            <span key={w.text}>
            <motion.span
              initial={reduce ? false : { y: 26 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "0px", amount: 0.08 }}
              transition={{ duration: 0.5, delay: i * 0.09, ease: [0.22, 1, 0.36, 1] }}
              className="mr-[0.28em] inline-block">
              {w.mark ? (
                <span className="inline-flex items-center gap-3 align-baseline">
                  <img {...logoImage} alt="" aria-hidden="true" loading="lazy" decoding="async" sizes="64px"
                    className="logo-img h-[0.82em] w-auto" />
                  {w.text}
                </span>
              ) : w.text}
            </motion.span>
            {i < words.length - 1 ? " " : ""}
            </span>
          ))}
        </h2>
        <motion.p
          initial={reduce ? false : { y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "0px", amount: 0.08 }}
          transition={{ duration: 0.5, delay: 0.55, ease: "easeOut" }}
          className="mt-6 max-w-xl text-lg leading-relaxed text-[#a1a1a1]">
          A specialist explains every finding. Then fixes them.
        </motion.p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="#scanner" className="flex items-center gap-2 rounded-full bg-[#ededed] px-7 py-3.5 font-medium text-black">
            <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Free scan
          </a>
          <button type="button" onClick={onCallback}
            className="flex items-center gap-2 rounded-full border border-[rgba(255,255,255,0.4)] px-7 py-3.5 font-medium text-[#ededed] hover:border-[#ff6b00]/70">
            <I d={P.phone} size={16} /> Free callback
          </button>
        </div>
        <p className="font-mono2 mt-6 text-[11px] tracking-[1.98px] text-[#a1a1a1]">
          PASSIVE · NO CARD
        </p>
      </div>
    </div>
  );
}

/* ---------- GDPR fine calculator: Article 83 ceilings, honest scenarios ----------
 * Statutory maximum = whichever is higher: fixed cap or % of worldwide
 * turnover. Scenario rows are illustrative fractions of that ceiling
 * (regulators weigh gravity, duration, negligence and cooperation under
 * Art. 83(2)) — never a prediction. Delay maths is labelled arithmetic:
 * fines do not accrue daily, waiting simply keeps the full ceiling in play. */
const VIOLATIONS = [
  { id: "consent", label: "Trackers before consent", tier: 2, fixed: 20_000_000, pct: 4, ref: "Art. 5 & 7 · Tier 2" },
  { id: "rights", label: "Privacy / data rights ignored", tier: 2, fixed: 20_000_000, pct: 4, ref: "Art. 12–14 · Tier 2" },
  { id: "security", label: "Weak security (headers, cookies, secrets)", tier: 1, fixed: 10_000_000, pct: 2, ref: "Art. 32 · Tier 1" },
  { id: "breach", label: "Breach reported late / never", tier: 1, fixed: 10_000_000, pct: 2, ref: "Art. 33–34 · Tier 1" },
] as const;
const TURNOVER_PRESETS = [250_000, 1_000_000, 5_000_000, 25_000_000, 100_000_000, 500_000_000];

function FineCalculator({ onCallback }: { onCallback: () => void }) {
  const [turnover, setTurnover] = useState(1_000_000);
  const [violationId, setViolationId] = useState<(typeof VIOLATIONS)[number]["id"]>("consent");
  const [delayDays, setDelayDays] = useState(90);
  const v = VIOLATIONS.find((x) => x.id === violationId) ?? VIOLATIONS[0]!;
  const pctAmount = (turnover * v.pct) / 100;
  const ceiling = Math.max(v.fixed, pctAmount);
  const pctWins = pctAmount > v.fixed;
  const scenarios = [
    { label: "Light scenario", frac: 0.001, note: "0.1% of ceiling" },
    { label: "Serious scenario", frac: 0.01, note: "1% of ceiling" },
    { label: "Severe scenario", frac: 0.1, note: "10% of ceiling" },
    { label: "Statutory ceiling", frac: 1, note: "Art. 83 maximum" },
  ];
  const severe = ceiling * 0.1;
  const perDayWaited = severe / delayDays;
  const daysTo2027 = Math.max(0, Math.ceil((Date.UTC(2027, 11, 2) - Date.now()) / 86_400_000));
  const auditShare = (2490 / severe) * 100;
  const inputCls = "w-full rounded-[6px] border border-[var(--border)] bg-[#0a0a0a] px-4 py-3 text-base text-[var(--text)] outline-none focus:border-[#ff6b00]/60";

  return (
    <div id="fine-calculator" className="mt-12 border border-white/10 bg-black">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5 sm:px-7">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">
          <DecryptText text="FINE CALCULATOR · ART. 83" />
        </p>
        <p className="font-mono2 text-[11px] tracking-[0.14em] text-[var(--dim)]">
          {daysTo2027.toLocaleString(uiLocale())} DAYS TO 2 DEC 2027
        </p>
      </div>
      <div className="grid gap-0 lg:grid-cols-[1fr_1.1fr]">
        {/* Inputs */}
        <div className="space-y-7 px-5 py-7 sm:px-7">
          <div>
            <label htmlFor="fine-turnover" className="mb-1.5 block text-sm font-medium text-[var(--dim)]">
              Worldwide annual turnover (€)
            </label>
            <input id="fine-turnover" type="number" inputMode="numeric" min={0} max={100_000_000_000} step={10_000}
              className={`${inputCls} font-mono2`} value={turnover}
              onChange={(e) => setTurnover(Math.min(100_000_000_000, Math.max(0, Number(e.target.value) || 0)))} />
            <input id="fine-turnover-range" type="range" min={5} max={9} step={0.01}
              aria-label="Worldwide turnover slider"
              className="ba-range mt-4 w-full"
              value={Math.log10(Math.max(100_000, turnover))}
              onChange={(e) => setTurnover(Math.round(10 ** Number(e.target.value) / 1000) * 1000)} />
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Turnover presets">
              {TURNOVER_PRESETS.map((p) => (
                <button key={p} type="button" aria-pressed={turnover === p} onClick={() => setTurnover(p)}
                  className={`font-mono2 rounded-[6px] px-2.5 py-1.5 text-xs ${turnover === p ? "bg-[#ededed] font-medium text-black" : "border border-white/15 text-[#a1a1a1] hover:border-[#ff6b00]/60"}`}>
                  {p >= 1_000_000 ? `€${p / 1_000_000}M` : `€${p / 1000}k`}
                </button>
              ))}
            </div>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-medium text-[var(--dim)]">What is wrong today?</legend>
            <div className="grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
              {VIOLATIONS.map((x) => (
                <button key={x.id} type="button" aria-pressed={violationId === x.id}
                  onClick={() => setViolationId(x.id)}
                  className={`px-4 py-3.5 text-left ${violationId === x.id ? "bg-[#161616]" : "bg-black hover:bg-[#0d0d0d]"}`}>
                  <span className={`block text-sm font-medium leading-snug ${violationId === x.id ? "text-[#ededed]" : "text-[#a1a1a1]"}`}>{x.label}</span>
                  <span className={`font-mono2 mt-1.5 block text-[10px] uppercase tracking-[0.14em] ${violationId === x.id ? "text-[#ff6b00]" : "text-[#666666]"}`}>{x.ref}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor="fine-delay" className="mb-1.5 flex items-baseline justify-between text-sm font-medium text-[var(--dim)]">
              If you wait before fixing
              <span className="font-mono2 text-base text-[#ededed]">{delayDays} days</span>
            </label>
            <input id="fine-delay" type="range" min={7} max={365} step={1} className="ba-range w-full"
              value={delayDays} onChange={(e) => setDelayDays(Number(e.target.value))} />
            <div className="font-mono2 mt-1.5 flex justify-between text-[10px] tracking-[0.14em] text-[#666666]">
              <span>1 WEEK</span><span>1 YEAR UNPROTECTED</span>
            </div>
          </div>
        </div>

        {/* Results */}
        <div className="border-t border-white/10 px-5 py-7 sm:px-7 lg:border-l lg:border-t-0" aria-live="polite">
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]">
            YOUR CEILING · TIER {v.tier}
          </p>
          <p className="font-display mt-2 text-5xl font-medium leading-none text-[#ff6b00] sm:text-6xl">{eur(ceiling)}</p>
          <p className="font-mono2 mt-3 text-[13px] leading-relaxed text-[#a1a1a1]">
            max( {eur(v.fixed)} fixed , {v.pct}% × {eur(turnover)} = {eur(pctAmount)} )
            <span className="text-[#ededed]"> → {pctWins ? "the % wins" : "the fixed cap wins"}</span>
          </p>

          <ul className="mt-7 space-y-3.5" aria-label="Illustrative fine scenarios as fractions of the ceiling">
            {scenarios.map((s) => (
              <li key={s.label}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 text-sm">
                  <span className={s.frac === 1 ? "font-medium text-[#ededed]" : "text-[#a1a1a1]"}>
                    {s.label} <span className="font-mono2 text-[10px] uppercase tracking-[0.12em] text-[#666666]">{s.note}</span>
                  </span>
                  <span className={`font-mono2 tabular-nums ${s.frac === 1 ? "text-[#ff6b00]" : "text-[#ededed]"}`}>{eur(ceiling * s.frac)}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-white/[0.07]" aria-hidden="true">
                  <div className={`h-full rounded-full transition-[width] duration-500 ease-out motion-reduce:transition-none ${s.frac === 1 ? "bg-[#ff6b00]" : "bg-[#8a8a8a]"}`}
                    style={{ width: `${Math.max(2, Math.sqrt(s.frac) * 100)}%` }} />
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-7 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2">
            <div className="bg-[#0a0a0a] p-4">
              <p className="font-mono2 text-[10px] uppercase tracking-[0.14em] text-[#666666]">Cost of waiting {delayDays} days</p>
              <p className="font-display mt-1.5 text-2xl font-medium">{eur(perDayWaited)}<span className="text-sm text-[var(--dim)]"> / day waited</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                Severe scenario spread over the wait. Fines do not accrue daily — waiting keeps the full {eur(ceiling)} ceiling in play, every day.
              </p>
            </div>
            <div className="bg-[#0a0a0a] p-4">
              <p className="font-mono2 text-[10px] uppercase tracking-[0.14em] text-[#666666]">Cost of acting now</p>
              <p className="font-display mt-1.5 text-2xl font-medium">€2,490<span className="text-sm text-[var(--dim)]"> Audit &amp; Fix</span></p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--dim)]">
                {auditShare < 0.1 ? "Under 0.1%" : `${auditShare.toFixed(1)}%`} of the severe scenario. Guard cover: €990/month ({eur(990 * 12)}/year) with fixes included.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
            <a href="#scanner" className="flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
              <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Check my exposure free
            </a>
            <button type="button" onClick={onCallback}
              className="flex flex-1 items-center justify-center gap-2 rounded-[6px] border border-white/20 px-5 py-3 text-sm text-[#ededed] hover:border-[#ff6b00]/60">
              <I d={P.phone} size={16} /> Free callback
            </button>
          </div>
          <p className="mt-4 text-xs leading-relaxed text-[#666666]">
            Illustrative scenarios, not a prediction and not legal advice. Regulators set the real amount
            by gravity, duration, negligence, cooperation and remediation (Art. 83(2)) — fixing and
            documenting early is exactly what keeps fines at the low end.
          </p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Blog: real current hacker / crypto / security news ----------
 * Headlines, dates, sources and links come from public RSS (server
 * action getNews, cached + refreshed). Summaries are original rewrites;
 * every card opens the original article. No copied article text. */
type NewsData = ApiResponse<typeof api, "getNews">;
const NEWS_CATS = [
  { id: "all", label: "All news" },
  { id: "hacker", label: "Hacker & security" },
  { id: "crypto", label: "Crypto" },
  { id: "official", label: "Official alerts" },
] as const;

/* Editorial covers, matched to each post so every headline carries
 * an image that fits its subject:
 * 1. Brand cover — when the story is about a named product, company
 *    or coin (Kali Linux, Bitcoin, Coinbase, WordPress, CISA…), the
 *    cover is the fitting VIGILA illustration darkened as backdrop
 *    with that brand's official logo centred on it (simple-icons
 *    paths; a plain wordmark where no logo path is published).
 *    Logos identify the subject of the story, nothing more.
 * 2. Topic cover — otherwise the original VIGILA illustration for
 *    the topic (ransomware, phishing, attack, crypto, official…). */
type NewsItem = NewsData["items"][number];
const NEWS_IMAGES = [
  { id: "ransomware", ...blogImage(blogRansomwareImg, blogRansomwareImg480, blogRansomwareImg800), alt: "Editorial illustration of a ransomware attack: chained server and locked files in a dark office", topics: /ransomware|extortion|lockbit|encrypt(ed|ion)? files|double extortion/i },
  { id: "phishing", ...blogImage(blogPhishingImg, blogPhishingImg480, blogPhishingImg800), alt: "Editorial illustration of a phishing attack: a glowing hook over a laptop, envelope, keys and cards", topics: /phish|credential|password|scam|fraud|social engineering|deepfake|impersonat|spoof/i },
  { id: "attack", ...blogImage(blogAttackImg, blogAttackImg480, blogAttackImg800), alt: "Editorial illustration of a cyber attack: a shattered shield leaking data over a world map and city", topics: /breach|leak|stolen|exposed|data theft|zero-day|vulnerab|exploit|backdoor|supply chain|malware|attack|hacked|compromis/i },
  { id: "redhat", ...blogImage(blogRedhatImg, blogRedhatImg480, blogRedhatImg800), alt: "Editorial illustration of a silhouetted figure in a red hat before dark server racks", topics: /kernel|open.?source|threat actor|apt\b|nation-state|espionage|spyware/i },
  { id: "crypto", ...blogImage(blogCryptoImg, blogCryptoImg480, blogCryptoImg800), alt: "Illustration of a cryptocurrency coin and hardware wallet behind a shield", topics: /bitcoin|crypto|wallet|ethereum|stablecoin|exchange|blockchain|token/i },
  { id: "official", ...blogImage(blogOfficialImg, blogOfficialImg480, blogOfficialImg800), alt: "Illustration of an official cybersecurity alert radar over a city at night", topics: /cisa|ncsc|advisory|alert|government|regulation|law|fine|gdpr|directive/i },
  { id: "hacker", ...blogImage(blogHackerImg, blogHackerImg480, blogHackerImg800), alt: "Illustration of a hooded figure at security monitors in a dark operations room", topics: /./ },
] as const;
type NewsImage = (typeof NEWS_IMAGES)[number];
type NewsImageId = NewsImage["id"];

/* Brand colour lifted toward white until it reads on the dark
 * backdrop (Apple black → white, Coinbase blue → light blue…);
 * already-bright brand colours (Bitcoin orange) stay exact. */
function brandColor(hex: string): string {
  const n = parseInt(hex, 16);
  let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const lum = () => (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  for (let i = 0; i < 8 && lum() < 0.55; i++) {
    r += (255 - r) * 0.28; g += (255 - g) * 0.28; b += (255 - b) * 0.28;
  }
  return `rgb(${Math.round(r)},${Math.round(g)},${Math.round(b)})`;
}

type NewsBrand = {
  id: string; label: string; bg: NewsImageId; topics: RegExp;
  path?: string; color: string;
};
const brand = (
  id: string, label: string, bg: NewsImageId, topics: RegExp,
  icon?: { path: string; hex: string },
): NewsBrand => ({
  id, label, bg, topics,
  path: icon?.path, color: icon ? brandColor(icon.hex) : "#ededed",
});

/* Ordered specific → general: Kali before Linux, Chrome before
 * Google, iOS before Apple, Instagram before Meta. Title is matched
 * before the summary, so a CISA alert about iOS still gets CISA. */
const NEWS_BRANDS: NewsBrand[] = [
  /* Linux & open source */
  brand("kali", "Kali Linux", "hacker", /\bkali( linux)?\b|\bnethunter\b/i, siKalilinux),
  brand("redhat", "Red Hat", "redhat", /\bred ?hat\b|\brhel\b/i, siRedhat),
  brand("ubuntu", "Ubuntu", "hacker", /\bubuntu\b/i, siUbuntu),
  brand("debian", "Debian", "hacker", /\bdebian\b/i, siDebian),
  brand("arch", "Arch Linux", "hacker", /\barch linux\b/i, siArchlinux),
  brand("fedora", "Fedora", "hacker", /\bfedora\b/i, siFedora),
  brand("freebsd", "FreeBSD", "attack", /\bfreebsd\b/i, siFreebsd),
  brand("opnsense", "OPNsense", "attack", /\bopnsense\b/i, siOpnsense),
  brand("pfsense", "pfSense", "attack", /\bpfsense\b/i, siPfsense),
  brand("gnome", "GNOME", "hacker", /\bgnome\b/i, siGnome),
  brand("linux", "Linux", "redhat", /\blinux\b/i, siLinux),
  /* Crypto */
  brand("bitcoin", "Bitcoin", "crypto", /\bbitcoin\b|\bbtc\b/i, siBitcoin),
  brand("ethereum", "Ethereum", "crypto", /\bethereum\b|\bether\b|\beth\b/i, siEthereum),
  brand("solana", "Solana", "crypto", /\bsolana\b/i, siSolana),
  brand("tether", "Tether", "crypto", /\btether\b|\busdt\b/i, siTether),
  brand("binance", "Binance", "crypto", /\bbinance\b/i, siBinance),
  brand("coinbase", "Coinbase", "crypto", /\bcoinbase\b/i, siCoinbase),
  brand("ripple", "Ripple · XRP", "crypto", /\bripple\b|\bxrp\b/i, siRipple),
  brand("cardano", "Cardano", "crypto", /\bcardano\b/i, siCardano),
  brand("dogecoin", "Dogecoin", "crypto", /\bdogecoin\b/i, siDogecoin),
  brand("chainlink", "Chainlink", "crypto", /\bchainlink\b/i, siChainlink),
  brand("robinhood", "Robinhood", "crypto", /\brobinhood\b/i, siRobinhood),
  brand("kraken", "Kraken", "crypto", /\bkraken\b/i),
  brand("metamask", "MetaMask", "crypto", /\bmetamask\b/i),
  brand("ledger", "Ledger", "crypto", /\bledger (wallet|nano|hardware)\b/i),
  /* Platforms & devices */
  brand("chrome", "Google Chrome", "attack", /\bchrome\b|\bchromium\b/i, siGooglechrome),
  brand("android", "Android", "attack", /\bandroid\b/i, siAndroid),
  brand("google", "Google", "attack", /\bgoogle\b|\bgmail\b/i, siGoogle),
  brand("ios", "iOS", "attack", /\bios\b|\bipados\b|\biphone\b|\bipad\b/i, siIos),
  brand("macos", "macOS", "attack", /\bmacos\b|\bmac ?os\b/i, siMacos),
  brand("apple", "Apple", "attack", /\bapple\b|\bicloud\b/i, siApple),
  brand("windows", "Windows", "attack", /\bwindows\b/i),
  brand("microsoft", "Microsoft", "attack", /\bmicrosoft\b|\bazure\b|\boutlook\b|\bexchange server\b|\bsharepoint\b/i),
  brand("samsung", "Samsung", "attack", /\bsamsung\b/i, siSamsung),
  brand("huawei", "Huawei", "attack", /\bhuawei\b/i, siHuawei),
  brand("xiaomi", "Xiaomi", "attack", /\bxiaomi\b/i, siXiaomi),
  brand("nvidia", "NVIDIA", "hacker", /\bnvidia\b/i, siNvidia),
  brand("intel", "Intel", "hacker", /\bintel\b/i, siIntel),
  brand("raspberrypi", "Raspberry Pi", "hacker", /\braspberry pi\b/i, siRaspberrypi),
  brand("dell", "Dell", "attack", /\bdell\b/i, siDell),
  brand("asus", "ASUS", "attack", /\basus\b/i, siAsus),
  brand("sony", "Sony", "attack", /\bsony\b|\bplaystation\b/i, siSony),
  /* Web, dev & infrastructure */
  brand("wordpress", "WordPress", "attack", /\bwordpress\b/i, siWordpress),
  brand("github", "GitHub", "hacker", /\bgithub\b/i, siGithub),
  brand("gitlab", "GitLab", "hacker", /\bgitlab\b/i, siGitlab),
  brand("cloudflare", "Cloudflare", "attack", /\bcloudflare\b/i, siCloudflare),
  brand("docker", "Docker", "hacker", /\bdocker\b/i, siDocker),
  brand("kubernetes", "Kubernetes", "hacker", /\bkubernetes\b|\bk8s\b/i, siKubernetes),
  brand("jenkins", "Jenkins", "hacker", /\bjenkins\b/i, siJenkins),
  brand("jira", "Jira", "attack", /\bjira\b/i, siJira),
  brand("confluence", "Confluence", "attack", /\bconfluence\b/i, siConfluence),
  brand("atlassian", "Atlassian", "attack", /\batlassian\b/i, siAtlassian),
  brand("mongodb", "MongoDB", "attack", /\bmongodb\b/i, siMongodb),
  brand("postgresql", "PostgreSQL", "attack", /\bpostgres(ql)?\b/i, siPostgresql),
  brand("elastic", "Elastic", "attack", /\belastic(search)?\b/i, siElastic),
  brand("sap", "SAP", "attack", /\bsap\b/i, siSap),
  brand("oracle", "Oracle", "attack", /\boracle\b/i),
  brand("amazon", "Amazon · AWS", "attack", /\bamazon\b|\baws\b/i),
  brand("shopify", "Shopify", "phishing", /\bshopify\b/i, siShopify),
  brand("adobe", "Adobe", "attack", /\badobe\b|\bacrobat\b/i),
  brand("zoom", "Zoom", "phishing", /\bzoom\b/i, siZoom),
  brand("slack", "Slack", "phishing", /\bslack\b/i),
  /* Security vendors */
  brand("cisco", "Cisco", "attack", /\bcisco\b/i, siCisco),
  brand("fortinet", "Fortinet", "attack", /\bfortinet\b|\bfortigate\b|\bfortios\b/i, siFortinet),
  brand("citrix", "Citrix", "attack", /\bcitrix\b|\bnetscaler\b/i, siCitrix),
  brand("vmware", "VMware", "attack", /\bvmware\b|\bvsphere\b|\besxi\b/i, siVmware),
  brand("paloalto", "Palo Alto Networks", "attack", /\bpalo alto\b|\bpan-os\b/i, siPaloaltonetworks),
  brand("sonicwall", "SonicWall", "attack", /\bsonicwall\b/i, siSonicwall),
  brand("crowdstrike", "CrowdStrike", "attack", /\bcrowdstrike\b/i),
  brand("ivanti", "Ivanti", "attack", /\bivanti\b/i),
  brand("zscaler", "Zscaler", "attack", /\bzscaler\b/i),
  brand("checkpoint", "Check Point", "attack", /\bcheck ?point\b/i),
  brand("servicenow", "ServiceNow", "attack", /\bservicenow\b/i),
  brand("splunk", "Splunk", "hacker", /\bsplunk\b/i, siSplunk),
  brand("okta", "Okta", "phishing", /\bokta\b/i, siOkta),
  brand("auth0", "Auth0", "phishing", /\bauth0\b/i, siAuth0),
  brand("1password", "1Password", "phishing", /\b1password\b/i, si1password),
  brand("lastpass", "LastPass", "phishing", /\blastpass\b/i, siLastpass),
  brand("bitwarden", "Bitwarden", "phishing", /\bbitwarden\b/i, siBitwarden),
  /* Social, messaging & AI */
  brand("whatsapp", "WhatsApp", "phishing", /\bwhatsapp\b/i, siWhatsapp),
  brand("instagram", "Instagram", "phishing", /\binstagram\b/i, siInstagram),
  brand("facebook", "Facebook", "phishing", /\bfacebook\b/i, siFacebook),
  brand("meta", "Meta", "phishing", /\bmeta\b/i, siMeta),
  brand("telegram", "Telegram", "phishing", /\btelegram\b/i, siTelegram),
  brand("signal", "Signal", "phishing", /\bsignal (app|messenger)\b/i, siSignal),
  brand("tiktok", "TikTok", "phishing", /\btiktok\b/i, siTiktok),
  brand("x", "X", "phishing", /\btwitter\b|\bx\.com\b/i, siX),
  brand("discord", "Discord", "phishing", /\bdiscord\b/i, siDiscord),
  brand("reddit", "Reddit", "phishing", /\breddit\b/i, siReddit),
  brand("youtube", "YouTube", "phishing", /\byoutube\b/i, siYoutube),
  brand("netflix", "Netflix", "phishing", /\bnetflix\b/i, siNetflix),
  brand("linkedin", "LinkedIn", "phishing", /\blinkedin\b/i),
  brand("openai", "OpenAI", "hacker", /\bopenai\b|\bchatgpt\b/i),
  brand("anthropic", "Anthropic", "hacker", /\banthropic\b|\bclaude\b/i, siAnthropic),
  /* Privacy, payments & official */
  brand("tor", "Tor", "hacker", /\btor (browser|network|project)\b/i, siTorproject),
  brand("proton", "Proton", "hacker", /\bproton(mail|vpn)?\b/i, siProton),
  brand("firefox", "Firefox", "attack", /\bfirefox\b/i, siFirefoxbrowser),
  brand("mozilla", "Mozilla", "attack", /\bmozilla\b/i, siMozilla),
  brand("brave", "Brave", "attack", /\bbrave browser\b/i, siBrave),
  brand("duckduckgo", "DuckDuckGo", "hacker", /\bduckduckgo\b/i, siDuckduckgo),
  brand("gnupg", "GnuPG", "hacker", /\bgnupg\b|\bgpg\b/i, siGnuprivacyguard),
  brand("paypal", "PayPal", "phishing", /\bpaypal\b/i, siPaypal),
  brand("visa", "Visa", "phishing", /\bvisa\b/i, siVisa),
  brand("mastercard", "Mastercard", "phishing", /\bmastercard\b/i, siMastercard),
  brand("stripe", "Stripe", "phishing", /\bstripe\b/i, siStripe),
  brand("revolut", "Revolut", "phishing", /\brevolut\b/i, siRevolut),
  brand("nexi", "Nexi", "attack", /\bnexi\b/i),
  brand("cisa", "CISA", "official", /\bcisa\b/i),
  brand("ncsc", "NCSC", "official", /\bncsc\b/i),
  brand("interpol", "INTERPOL", "official", /\binterpol\b/i),
  brand("eu", "European Union", "official", /\beuropean union\b|\beuropol\b|\bmica\b|\bgdpr\b|\beu\b/i, siEuropeanunion),
];

type NewsCover =
  | { kind: "brand"; brand: NewsBrand; bg: NewsImage; alt: string }
  | { kind: "image"; img: NewsImage; alt: string };

/* One cover per post: brand match first (title, then summary), then
 * topic illustration, then category. Generic illustrations never
 * repeat back-to-back; a brand cover always stays (two Coinbase
 * stories both show Coinbase) but its backdrop rotates on repeats. */
function assignNewsCovers(items: NewsItem[]): Map<string, NewsCover> {
  const byId = (id: NewsImageId): NewsImage =>
    NEWS_IMAGES.find((i) => i.id === id) ?? NEWS_IMAGES[NEWS_IMAGES.length - 1] ?? NEWS_IMAGES[0];
  const map = new Map<string, NewsCover>();
  let prevGeneric: string | null = null;
  let prevBrand: string | null = null;
  let brandRun = 0;
  items.forEach((item, idx) => {
    const found =
      NEWS_BRANDS.find((b) => b.topics.test(item.title)) ??
      NEWS_BRANDS.find((b) => b.topics.test(item.summary ?? ""));
    if (found) {
      brandRun = found.id === prevBrand ? brandRun + 1 : 0;
      const rotate: NewsImageId[] = [found.bg, "attack", "hacker", "official"];
      const bg = byId(rotate[brandRun % rotate.length] ?? found.bg);
      map.set(item.id, {
        kind: "brand", brand: found, bg,
        alt: `${found.label} logo over a VIGILA editorial illustration`,
      });
      prevBrand = found.id;
      prevGeneric = null;
      return;
    }
    prevBrand = null;
    brandRun = 0;
    const text = `${item.title} ${item.summary ?? ""}`;
    let pick: NewsImage =
      NEWS_IMAGES.find((i) => i.id !== "hacker" && i.topics.test(text)) ??
      byId(item.category === "crypto" ? "crypto" : item.category === "official" ? "official" : "hacker");
    if (pick.id === prevGeneric) {
      pick = NEWS_IMAGES[(NEWS_IMAGES.indexOf(pick) + 1 + (idx % 3)) % NEWS_IMAGES.length] ?? pick;
      if (pick.id === prevGeneric) pick = NEWS_IMAGES[(NEWS_IMAGES.indexOf(pick) + 1) % NEWS_IMAGES.length] ?? pick;
    }
    map.set(item.id, { kind: "image", img: pick, alt: pick.alt });
    prevGeneric = pick.id;
  });
  return map;
}

/* Brand cover: darkened thematic illustration + official logo (or
 * wordmark) centred, brand name in mono underneath. */
function NewsCoverArt({ cover, variant }: { cover: NewsCover; variant: "featured" | "thumb" }) {
  const featured = variant === "featured";
  if (cover.kind === "image") {
    return (
      <img src={cover.img.src} srcSet={cover.img.srcSet}
        width={cover.img.width} height={cover.img.height}
        sizes={featured ? "(min-width: 1024px) 640px, calc(100vw - 64px)" : "(min-width: 640px) 196px, (min-width: 420px) 132px, 104px"}
        alt={featured ? cover.alt : ""} aria-hidden={featured ? undefined : true}
        loading={featured ? undefined : "lazy"} decoding="async"
        className={`blog-img h-full w-full object-cover ${featured ? "aspect-[16/9] lg:aspect-auto lg:min-h-[460px]" : "aspect-[16/10]"}`} />
    );
  }
  const b = cover.brand;
  return (
    <div role={featured ? "img" : undefined} aria-label={featured ? cover.alt : undefined}
      aria-hidden={featured ? undefined : true}
      className={`relative h-full w-full overflow-hidden bg-black ${featured ? "aspect-[16/9] lg:aspect-auto lg:min-h-[460px]" : "aspect-[16/10]"}`}>
      <img src={cover.bg.src} srcSet={cover.bg.srcSet}
        width={cover.bg.width} height={cover.bg.height}
        sizes={featured ? "(min-width: 1024px) 640px, calc(100vw - 64px)" : "(min-width: 640px) 196px, (min-width: 420px) 132px, 104px"}
        alt="" aria-hidden="true" loading={featured ? undefined : "lazy"} decoding="async"
        className="blog-img absolute inset-0 h-full w-full object-cover opacity-60" />
      <div aria-hidden="true" className="absolute inset-0 bg-[radial-gradient(ellipse_72%_78%_at_50%_50%,rgba(0,0,0,0.08)_0%,rgba(0,0,0,0.48)_72%,rgba(0,0,0,0.78)_100%)]" />
      <div className={`absolute inset-0 flex flex-col items-center justify-center ${featured ? "gap-4 px-6 py-8 sm:gap-5" : "gap-1.5 px-2 py-2 sm:gap-2.5"}`}>
        {b.path ? (
          <svg viewBox="0 0 24 24" aria-hidden="true"
            className={featured ? "h-28 w-28 shrink-0 sm:h-36 sm:w-36 lg:h-40 lg:w-40" : "h-10 w-10 shrink-0 min-[420px]:h-12 min-[420px]:w-12 sm:h-16 sm:w-16"}
            style={{ fill: b.color, filter: "drop-shadow(0 10px 28px rgba(0,0,0,0.85))" }}>
            <path d={b.path} />
          </svg>
        ) : (
          <span aria-hidden="true"
            className={`font-display max-w-full text-center font-bold uppercase leading-none tracking-[0.04em] text-[#ededed] ${featured ? "text-4xl sm:text-5xl lg:text-6xl" : "text-[13px] min-[420px]:text-base sm:text-xl"}`}
            style={{ textShadow: "0 10px 28px rgba(0,0,0,0.85)" }}>
            {b.label}
          </span>
        )}
        <span className={`flex items-center ${featured ? "gap-3" : "gap-1.5"}`}>
          <span aria-hidden="true" className={`bg-[#ff6b00] ${featured ? "h-px w-8" : "hidden h-px w-3 min-[420px]:block"}`} />
          <span className={`font-mono2 whitespace-nowrap uppercase text-[#ededed] ${featured ? "text-[11px] tracking-[0.28em] sm:text-xs" : "text-[7px] tracking-[0.18em] min-[420px]:text-[8px] sm:text-[9px]"}`}>
            {b.label}
          </span>
          <span aria-hidden="true" className={`bg-[#ff6b00] ${featured ? "h-px w-8" : "hidden h-px w-3 min-[420px]:block"}`} />
        </span>
      </div>
    </div>
  );
}

function newsDate(iso: string): string {
  const d = new Date(iso);
  const mins = Math.round((Date.now() - d.getTime()) / 60_000);
  const rel = mins < 60 ? `${Math.max(1, mins)}m ago`
    : mins < 60 * 24 ? `${Math.round(mins / 60)}h ago`
    : `${Math.round(mins / (60 * 24))}d ago`;
  return `${rel} · ${d.toLocaleDateString(uiLocale(), { day: "numeric", month: "short", year: "numeric" })}`;
}

function BlogSection() {
  const [cat, setCat] = useState<(typeof NEWS_CATS)[number]["id"]>("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const query = useQuery({
    queryKey: ["vigila-news"],
    queryFn: () => api.getNews({ refresh: false }),
    staleTime: 30 * 60 * 1000,
    retry: 1,
  });
  const queryClient = useQueryClient();
  const refresh = useMutation({
    mutationFn: () => api.getNews({ refresh: true }),
    onSuccess: (data) => queryClient.setQueryData(["vigila-news"], data),
  });
  const data: NewsData | undefined = query.data;
  const items = (data?.items ?? []).filter((i) => cat === "all" || i.category === cat);
  const featured = items.find((i) => i.id === selectedId) ?? items[0];
  const rest = items.filter((i) => i.id !== featured?.id);
  const catLabel = (c: string) => c === "crypto" ? "CRYPTO" : c === "official" ? "OFFICIAL ALERT" : "HACKER / SECURITY";
  const covers = assignNewsCovers(items);
  const coverOf = (item: NewsItem): NewsCover =>
    covers.get(item.id) ?? { kind: "image", img: NEWS_IMAGES[NEWS_IMAGES.length - 1] ?? NEWS_IMAGES[0], alt: NEWS_IMAGES[NEWS_IMAGES.length - 1]?.alt ?? "" };
  const pick = (id: string) => {
    setSelectedId(id);
    document.getElementById("blog-article")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section id="blog" aria-label="Blog: hacker, crypto and cybersecurity news" className="bg-[#0a0a0a]">
      <div className="shell section-pad">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">
              <DecryptText text="06 · VIGILA BLOG · LIVE THREAT NEWS" />
            </p>
            <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
              Hacker &amp; crypto news, <span className="u-accent">current</span>.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">
              Real headlines from official alerts and security press. Short original briefs — full story at the source.
            </p>
          </div>
          <div className="flex flex-col items-start gap-2 sm:items-end">
            <button type="button" onClick={() => refresh.mutate()} disabled={refresh.isPending || query.isFetching}
              aria-label="Refresh news headlines"
              className="flex items-center gap-2 rounded-[6px] border border-white/20 px-4 py-2.5 text-sm text-[#ededed] hover:border-[#ff6b00]/60 disabled:opacity-60">
              <span className={`h-2 w-2 rounded-full bg-[#ff6b00] ${refresh.isPending ? "pulse-dot" : ""}`} />
              {refresh.isPending ? "Refreshing…" : "Refresh news"}
            </button>
            <p className="font-mono2 text-[11px] tracking-[0.12em] text-[#666666]" aria-live="polite">
              {data?.fetchedAt
                ? `UPDATED ${newsDate(data.fetchedAt).toUpperCase()}${data.stale ? " · STALE, RETRYING" : ""}`
                : "LOADING HEADLINES…"}
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-1.5" role="group" aria-label="Filter news by category">
          {NEWS_CATS.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id}
              onClick={() => { setCat(c.id); setSelectedId(null); }}
              className={`rounded-[6px] px-3.5 py-2 text-sm ${cat === c.id ? "bg-[#ededed] font-medium text-black" : "border border-white/15 text-[#a1a1a1] hover:border-[#ff6b00]/60"}`}>
              {c.label}
            </button>
          ))}
        </div>

        {query.isPending ? (
          <div className="mt-8 border border-white/10 bg-black" aria-label="Loading news">
            <div className="aspect-[16/9] w-full bg-white/[0.04] sm:aspect-[21/9]" aria-hidden="true" />
            <div className="p-5 sm:p-7" aria-hidden="true">
              <div className="h-3 w-32 rounded bg-white/10" />
              <div className="mt-4 h-6 w-full rounded bg-white/10" />
              <div className="mt-2 h-6 w-2/3 rounded bg-white/10" />
              <div className="mt-4 h-3 w-full rounded bg-white/[0.06]" />
              <div className="mt-2 h-3 w-5/6 rounded bg-white/[0.06]" />
            </div>
            <p className="sr-only" role="status">Loading current headlines…</p>
          </div>
        ) : !featured ? (
          <div className="mt-8 border border-white/10 bg-black px-6 py-12 text-center">
            <p className="font-display text-xl font-medium">Headlines unavailable right now.</p>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-[var(--dim)]">
              The news sources did not answer. Nothing is invented here — try again in a moment.
            </p>
            <button type="button" onClick={() => refresh.mutate()} disabled={refresh.isPending}
              className="mt-5 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black disabled:opacity-60">
              {refresh.isPending ? "Retrying…" : "Retry"}
            </button>
          </div>
        ) : (
          <>
            {/* Featured article: hero image, title, meta, short body, source */}
            <article id="blog-article" className="mt-10 grid scroll-mt-24 border border-white/10 bg-black lg:grid-cols-[1.35fr_1fr]">
              <figure className="product-stage relative overflow-hidden p-3 sm:p-5 lg:p-7">
                <div className="h-full overflow-hidden rounded-[6px] shadow-[0_24px_70px_rgba(0,0,0,0.38)]">
                  <NewsCoverArt cover={coverOf(featured)} variant="featured" />
                </div>
                <span className="font-mono2 absolute left-6 top-6 bg-black/75 px-2.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#ff9e45] backdrop-blur-sm lg:left-10 lg:top-10">
                  {catLabel(featured.category)}
                </span>
              </figure>
              <div className="flex flex-col px-5 py-7 sm:px-8 sm:py-9 lg:justify-center">
                <h3 className="font-display max-w-3xl text-[26px] font-medium leading-[1.15] sm:text-[34px]">
                  <a href={featured.url} target="_blank" rel="noreferrer" className="hover:text-[#ff9e45]">
                    {featured.title}
                  </a>
                </h3>
                <p className="font-mono2 mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] uppercase tracking-[0.12em] text-[#666666]">
                  <span className="text-[#a1a1a1]">{featured.source}</span>
                  <span aria-hidden="true">·</span>
                  <time dateTime={featured.publishedAt}>{newsDate(featured.publishedAt)}</time>
                  <span aria-hidden="true">·</span>
                  <span>{catLabel(featured.category)}</span>
                </p>
                {featured.summary && (
                  <p className="mt-4 max-w-3xl text-base leading-relaxed text-[var(--dim)]">{featured.summary}</p>
                )}
                <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-6">
                  <a href={featured.url} target="_blank" rel="noreferrer"
                    aria-label={`Read original at ${featured.source}: ${featured.title}`}
                    className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                    Read at {featured.source} <I d={P.arrow} size={15} />
                  </a>
                  <p className="text-xs text-[#666666]">Original brief by VIGILA. Full story at the source.</p>
                </div>
              </div>
            </article>

            {/* Tag-style list: image, category, title, date */}
            <ul className="mt-px grid gap-px border border-white/10 bg-white/10 lg:grid-cols-2" aria-label="More headlines">
              {rest.map((item) => (
                <li key={item.id} className="bg-black">
                  <article className="flex h-full gap-4 px-4 py-5 transition-colors hover:bg-[#0d0d0d] sm:gap-5 sm:px-6 sm:py-6">
                    <button type="button" onClick={() => pick(item.id)}
                      aria-label={`Open brief: ${item.title}`}
                      className="relative block w-[104px] shrink-0 self-start overflow-hidden min-[420px]:w-[132px] sm:w-[196px]">
                      <NewsCoverArt cover={coverOf(item)} variant="thumb" />
                    </button>
                    <div className="min-w-0 flex-1">
                      <p className="font-mono2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] uppercase tracking-[0.14em]">
                        <span className={item.category === "official" ? "text-[#ff6b00]" : "text-[#a1a1a1]"}>{catLabel(item.category)}</span>
                        <span aria-hidden="true" className="text-[#444444]">/</span>
                        <span className="text-[#666666]">{item.source}</span>
                      </p>
                      <h3 className="font-display mt-1.5 text-[16px] font-medium leading-snug sm:text-[18px]">
                        <button type="button" onClick={() => pick(item.id)} className="text-left hover:text-[#ff9e45]">
                          {item.title}
                        </button>
                      </h3>
                      {item.summary && (
                        <p className="mt-1.5 line-clamp-2 hidden text-sm leading-relaxed text-[var(--dim)] sm:block">{item.summary}</p>
                      )}
                      <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                        <time dateTime={item.publishedAt} className="font-mono2 text-[11px] tracking-[0.08em] text-[#666666]">
                          {newsDate(item.publishedAt)}
                        </time>
                        <a href={item.url} target="_blank" rel="noreferrer"
                          aria-label={`Read original at ${item.source}: ${item.title}`}
                          className="flex items-center gap-1.5 text-[13px] font-medium text-[#ededed] hover:text-[#ff6b00]">
                          Read at source <I d={P.arrow} size={14} />
                        </a>
                      </p>
                    </div>
                  </article>
                </li>
              ))}
            </ul>
          </>
        )}

        <p className="mt-5 text-xs leading-relaxed text-[#666666]">
          Sources: CISA · NCSC · The Hacker News · BleepingComputer · Krebs on Security · SecurityWeek ·
          Cointelegraph (incl. Bitcoin tag) · Decrypt (public RSS, refreshed automatically). Briefs are
          original summaries; covers pair VIGILA illustrations with the logo of the product each story is about
          (logos belong to their owners); headlines and stories belong to their publishers.
        </p>
      </div>
    </section>
  );
}

/* ---------- SSH terminal: attacks watched and blocked, safely simulated ---------- */
type SimLine = { text: string; tone: "cmd" | "ok" | "bad" | "warn" | "dim" };
/* SSH terminal scenarios: a realistic session on the shield host.
   Safe simulation, declared in the UI — the commands shown are
   defensive (watch logs, check bans, verify fixes); attacks appear
   only as log lines. No real connection, no exploit, no target. */
const SSH_CONNECT: SimLine[] = [
  { text: "you@laptop:~$ ssh vigila@shield", tone: "cmd" },
  { text: "Connected to shield — encrypted session (simulated, no real server)", tone: "dim" },
];
const SIM_SCENARIOS: Array<{
  id: string; tab: string; title: string; verdict: string; fix: string;
  meter: { label: string; max: number; unit: string; final: number };
  lines: SimLine[];
}> = [
  {
    id: "credential", tab: "SSH brute force", title: "SSH brute force — credential stuffing",
    verdict: "[BLOCKED]", fix: "Fix: rate-limiting, lockout, MFA, hardened cookies.",
    meter: { label: "login attempts", max: 1240, unit: "", final: 1240 },
    lines: [
      ...SSH_CONNECT,
      { text: "vigila@shield:~$ tail -f /var/log/auth.log", tone: "cmd" },
      { text: "Failed password for admin from rotating sources — 180/min", tone: "warn" },
      { text: "Same accounts, thousands of passwords — credential stuffing", tone: "bad" },
      { text: "vigila@shield:~$ fail2ban-client status sshd", tone: "cmd" },
      { text: "Rate-limit + lockout engaged — hostile sources banned", tone: "ok" },
      { text: "vigila@shield:~$ vigila shield verify --mfa", tone: "cmd" },
      { text: "[BLOCKED] 1,240 attempts rejected · MFA forced · 0 accounts compromised", tone: "ok" },
    ],
  },
  {
    id: "xss", tab: "XSS injection", title: "XSS — foreign script injection",
    verdict: "[BLOCKED]", fix: "Fix: strict CSP with nonces, no unsafe-inline.",
    meter: { label: "foreign scripts", max: 14, unit: "", final: 0 },
    lines: [
      ...SSH_CONNECT,
      { text: "vigila@shield:~$ vigila watch --csp-reports", tone: "cmd" },
      { text: "Foreign script appears in page — unknown origin", tone: "bad" },
      { text: "Script tries to read session data — denied", tone: "warn" },
      { text: "vigila@shield:~$ grep -i content-security-policy /etc/vigila/headers.conf", tone: "cmd" },
      { text: "CSP active, script not allow-listed — browser refuses execution", tone: "ok" },
      { text: "[BLOCKED] injected code executed 0 times · page renders clean", tone: "ok" },
    ],
  },
  {
    id: "tracker", tab: "Tracker exfiltration", title: "Tracker exfiltration — data before consent",
    verdict: "[BLOCKED]", fix: "Fix: consent gate — trackers held until Accept.",
    meter: { label: "trackers firing early", max: 9, unit: "", final: 0 },
    lines: [
      ...SSH_CONNECT,
      { text: "vigila@shield:~$ vigila watch --consent", tone: "cmd" },
      { text: "Page loads, banner still unanswered …", tone: "dim" },
      { text: "Analytics + ad pixels fire anyway — 9 trackers, data leaving", tone: "bad" },
      { text: "Visitor data sent before consent — GDPR Art. 5 & 7 risk", tone: "warn" },
      { text: "vigila@shield:~$ vigila consent-gate --enforce", tone: "cmd" },
      { text: "[BLOCKED] trackers held · 0 bytes before consent · start only after Accept", tone: "ok" },
    ],
  },
  {
    id: "ransomware", tab: "Ransomware behaviour", title: "Ransomware behaviour — fake files in sandbox",
    verdict: "[CONTAINED]", fix: "Fix: least privilege, isolated backups, rehearsed restore.",
    meter: { label: "fake files renamed", max: 312, unit: "", final: 312 },
    lines: [
      ...SSH_CONNECT,
      { text: "vigila@shield:~$ vigila watch --files", tone: "cmd" },
      { text: "Fake files renamed in bulk — invoice-01.locked, invoice-02.locked …", tone: "bad" },
      { text: "Mass-change behaviour detected — 312 files", tone: "warn" },
      { text: "vigila@shield:~$ vigila isolate --process && vigila backup --verify", tone: "cmd" },
      { text: "Process isolated from network · clean snapshot verified", tone: "ok" },
      { text: "[CONTAINED] restore rehearsed · real files touched: 0 (simulation)", tone: "ok" },
    ],
  },
  {
    id: "miner", tab: "Cryptominer", title: "Cryptominer — CPU spike script",
    verdict: "[REMOVED]", fix: "Fix: CSP + SRI on every third-party script.",
    meter: { label: "visitor CPU", max: 96, unit: "%", final: 4 },
    lines: [
      ...SSH_CONNECT,
      { text: "vigila@shield:~$ vigila watch --scripts", tone: "cmd" },
      { text: "Third-party script loads unpinned — visitor CPU spikes to 96%", tone: "bad" },
      { text: "vigila@shield:~$ vigila sri --check", tone: "cmd" },
      { text: "Integrity check (SRI): hash mismatch — script does not match", tone: "warn" },
      { text: "[BLOCKED] script refused by CSP · CPU back to 4% · mining stopped", tone: "ok" },
    ],
  },
];

const DEFENCE_LOG: Array<{ tag: string; text: string }> = [
  { tag: "[SCAN]", text: "headers re-checked, CSP present" },
  { tag: "[WARN]", text: "new third-party script detected" },
  { tag: "[BLOCKED]", text: "tracker held before consent" },
  { tag: "[SCAN]", text: "cookies Secure + HttpOnly + SameSite" },
  { tag: "[WARN]", text: "login attempts above baseline" },
  { tag: "[BLOCKED]", text: "foreign script refused by CSP" },
  { tag: "[SCAN]", text: "privacy policy reachable, current" },
  { tag: "[BLOCKED]", text: "unpinned script removed (SRI)" },
];


/** Animated count-up, once in viewport, ease-out. Reduced motion: final value immediately. */
/** Odometer digit-roll counter: each digit column rolls to its value in viewport. */

function MalwareSection({ onCallback }: { onCallback: () => void }) {
  const reduce = reducedMotion();
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState(reduce ? SIM_SCENARIOS[0]!.lines.length : 0);
  const [typed, setTyped] = useState(0); // chars typed of the current command line
  const [inView, setInView] = useState(false);
  const [tick, setTick] = useState(0);
  const ref = useRef<HTMLElement>(null);
  const scenario = SIM_SCENARIOS[idx] ?? SIM_SCENARIOS[0]!;
  const done = shown >= scenario.lines.length;
  const toneCls = { cmd: "text-[#ededed]", ok: "text-[#a1a1a1]", bad: "text-[#ff6b00]", warn: "text-[#ff9e45]", dim: "text-[#666666]" } as const;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      setInView(e.isIntersecting);
    }), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduce]);

  // Auto-play only: commands type character by character while the
  // terminal is in the viewport; output lines land after a beat.
  useEffect(() => {
    if (!inView || reduce || done) return;
    const current = scenario.lines[shown];
    if (!current) return;
    // Type only the command after "$ " — the prompt frame is
    // already on screen, so counting it would hide the first
    // characters and desync the keypress cap.
    const command = current.tone === "cmd"
      ? current.text.slice(current.text.indexOf("$ ") + 2)
      : "";
    if (current.tone === "cmd" && typed < command.length) {
      // Long commands type faster so a scenario never drags;
      // hidden tabs pause instead of burning timers.
      const step = command.length > 42 ? 3 : command.length > 28 ? 2 : 1;
      const t = setTimeout(() => {
        if (!document.hidden) setTyped((n) => Math.min(command.length, n + step));
      }, 30);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => {
      setShown((n) => Math.min(n + 1, scenario.lines.length));
      setTyped(0);
    }, current.tone === "cmd" ? 380 : 560);
    return () => clearTimeout(t);
  }, [inView, reduce, done, shown, typed, scenario]);

  // Loop scenarios automatically: hold the verdict, then roll into
  // the next scenario. Pauses off-screen; static with reduced motion.
  useEffect(() => {
    if (!done || !inView || reduce) return;
    const t = setTimeout(() => {
      setIdx((i) => (i + 1) % SIM_SCENARIOS.length);
      setShown(0);
      setTyped(0);
    }, 3800);
    return () => clearTimeout(t);
  }, [done, inView, reduce, idx]);

  useEffect(() => {
    if (!inView || reduce) return;
    const iv = setInterval(() => setTick((n) => n + 1), 2400);
    return () => clearInterval(iv);
  }, [inView, reduce]);

  const pick = (i: number) => {
    setIdx(i);
    setShown(reduce ? (SIM_SCENARIOS[i]?.lines.length ?? 0) : 0);
    setTyped(0);
  };
  const currentLine = !done ? scenario.lines[shown] : undefined;
  const currentCommand = currentLine?.tone === "cmd"
    ? currentLine.text.slice(currentLine.text.indexOf("$ ") + 2)
    : "";
  const lastKey = !reduce && currentLine?.tone === "cmd" && typed > 0
    ? (currentCommand[typed - 1] === " " ? "␣" : currentCommand[typed - 1])
    : null;
  const meterValue = done ? scenario.meter.final : Math.round((shown / scenario.lines.length) * scenario.meter.max);
  const logRows = Array.from({ length: 3 }, (_, k) => {
    const n = tick + k;
    const row = DEFENCE_LOG[n % DEFENCE_LOG.length] ?? DEFENCE_LOG[0]!;
    return { ...row, ago: `${(2 - k) * 4}s ago`, key: n };
  });

  return (
    <section id="ssh-terminal" ref={ref} aria-label="SSH terminal simulation: attacks watched and blocked" className="bg-[#0a0a0a]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]"><DecryptText text="01 · VIGILA LIVE DEFENCE" /></p>
        <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
          Attacks, <span className="u-accent">blocked</span> live.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">
          Watch defensive commands typed live. Safe simulation — no real connection, no malware.
        </p>

        <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px] xl:grid-cols-[minmax(0,1fr)_400px] xl:gap-14">
          {/* Terminal on the warm product stage */}
          <div className="product-stage rounded-[6px] p-3 sm:p-5 lg:p-7">
           <div className="overflow-hidden rounded-[6px] bg-black shadow-[0_24px_70px_rgba(0,0,0,0.38)]">
            <TerminalHeader title="ssh — vigila@shield: ~" chip="SIMULATION" right={lastKey ? (
              <span key={`${idx}-${shown}-${typed}`} aria-hidden="true"
                className="keypress font-mono2 flex h-7 min-w-7 items-center justify-center rounded-[4px] border border-b-2 border-white/30 bg-[#161616] px-1.5 text-[13px] font-medium text-[#ededed]">
                {lastKey}
              </span>
            ) : undefined} />
            <div className="flex flex-wrap gap-1 border-b border-white/10 px-3 py-2" role="tablist" aria-label="Attack scenarios in the SSH terminal">
              {SIM_SCENARIOS.map((sc, i) => (
                <button key={sc.id} type="button" role="tab" aria-selected={idx === i} onClick={() => pick(i)}
                  className={`font-mono2 shrink-0 whitespace-nowrap rounded-[6px] px-3 py-2 text-xs ${idx === i ? "bg-[#ededed] font-medium text-black" : "border border-white/15 text-[#a1a1a1] hover:border-[#ff6b00]/60 hover:text-[#ededed]"}`}>
                  {sc.tab}
                </button>
              ))}
            </div>
            <div className="ssh-screen font-mono2 min-h-[420px] px-4 py-4 text-[12.5px] leading-6 sm:min-h-[400px] sm:text-[13.5px]"
              aria-label={`Simulated SSH terminal: ${scenario.title}. ${done ? `Verdict ${scenario.verdict}. ${scenario.fix}` : "Running"}`}>
              <p className="sr-only">{scenario.title}. {done ? `${scenario.verdict} ${scenario.fix}` : "Simulation running."}</p>
              <div aria-hidden="true">
              <div className="mb-4 border-b border-white/[0.07] pb-4">
                <NeofetchCard />
              </div>
              <p className="mb-3 text-[#666666]"># {scenario.title} — simulated session, generic names only</p>
              {scenario.lines.slice(0, shown).map((l, i) => (
                <div key={`${i}-${l.text}`} className={`${toneCls[l.tone]} break-words`}>
                  {l.tone === "cmd" ? <KaliCmdLine text={l.text} /> : <AnsiLine text={l.text} />}
                </div>
              ))}
              {!done && currentLine?.tone === "cmd" && (
                <div className="break-words">
                  <KaliCmdLine
                    text={currentLine.text.replace(/\$ .*$/, "$ ") + currentCommand.slice(0, typed)}
                    caret
                  />
                </div>
              )}
              {!done && currentLine?.tone !== "cmd" && (
                <p><TermCaret /></p>
              )}
              </div>
              {done && (
                <p className="mt-3 border-t border-white/10 pt-3">
                  <span className="font-medium text-[#ff6b00]">{scenario.verdict}</span>{" "}
                  <span className="text-[#ededed]">{scenario.fix}</span>
                </p>
              )}
            </div>
            <div className="border-t border-white/10 px-4 py-4">
              <div className="flex flex-wrap items-center gap-4">
                <p className="font-mono2 flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#666666]">
                  <span className={`h-2 w-2 rounded-full bg-[#ff6b00] ${reduce ? "" : "pulse-dot"}`} />
                  {reduce ? "STATIC — REDUCED MOTION" : "AUTO-LOOP"}
                </p>
                <div className="min-w-[180px] flex-1">
                  <div className="font-mono2 flex justify-between text-[11px] tracking-[0.14em] text-[#666666]">
                    <span>{scenario.meter.label.toUpperCase()}</span>
                    <span className={done ? "text-[#ededed]" : "text-[#ff6b00]"}>{meterValue.toLocaleString(uiLocale())}{scenario.meter.unit}</span>
                  </div>
                  <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10" role="progressbar"
                    aria-valuenow={shown} aria-valuemin={0} aria-valuemax={scenario.lines.length} aria-label="Simulation progress">
                    <div className="h-full bg-[#ededed] transition-all duration-500" style={{ width: `${(shown / scenario.lines.length) * 100}%` }} />
                  </div>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <a href="#scanner" className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                  Scan free <I d={P.arrow} size={16} />
                </a>
                <button type="button" onClick={onCallback}
                  className="flex items-center gap-2 rounded-[6px] border border-white/20 px-5 py-3 text-sm text-[#ededed] hover:border-[#ff6b00]/60">
                  <I d={P.phone} size={16} /> Book a callback
                </button>
              </div>
            </div>
           </div>
          </div>

          {/* Feature rail + live defence log */}
          <aside className="flex flex-col" aria-label="Live defence log, simulated demo">
            <div className="space-y-8 pb-9">
              {[
                ["Commands, typed live", "Every keypress visible. Defensive checks only."],
                ["Verdict, then fix", "Each scenario ends with the control that stops it."],
                ["Nothing real is touched", "Generic names, fake files, no connection."],
              ].map(([title, text]) => (
                <div key={title}>
                  <h3 className="font-display text-lg font-medium">{title}</h3>
                  <p className="mt-2 leading-relaxed text-[var(--dim)]">{text}</p>
                </div>
              ))}
            </div>
            <div className="border border-white/10 bg-[#0a0a0a]">
            <div className="border-b border-white/10 px-4 py-3">
              <p className="font-mono2 flex items-center gap-2 text-[11px] tracking-[0.14em] text-[#a1a1a1]">
                <span className="pulse-dot h-2 w-2 rounded-full bg-[#ff6b00]" /> DEFENCE LOG — DEMO
              </p>
            </div>
            <ul className="font-mono2 flex-1 space-y-3 px-4 py-4 text-[12.5px] leading-5">
              {logRows.map((r) => (
                <li key={r.key} className="flex gap-2.5">
                  <span className={r.tag === "[BLOCKED]" ? "shrink-0 text-[#ff6b00]" : r.tag === "[WARN]" ? "shrink-0 text-[#ff9e45]" : "shrink-0 text-[#a1a1a1]"}>{r.tag}</span>
                  <span className="flex-1 text-[#ededed]">{r.text}</span>
                  <span className="shrink-0 text-[#666666]">{r.ago}</span>
                </li>
              ))}
            </ul>
            <p aria-hidden="true" className="font-mono2 border-t border-white/[0.07] px-4 py-2.5 text-[12px]">
              <KaliPrompt command="vigila watch --live" caret />
            </p>
            <div className="border-t border-white/10 px-4 py-4">
              <a href="#/pricing" className="inline-flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                See Guard cover <I d={P.arrow} size={15} />
              </a>
            </div>
            </div>
          </aside>
        </div>

        {/* Editorial covers: the attacks behind the headlines */}
        <div className="mt-12 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
          {[
            { ...blogImage(blogRedhatImg, blogRedhatImg480, blogRedhatImg800), label: "RED HAT", text: "The attacker you never see.", alt: "Editorial illustration of a silhouetted figure in a red hat before dark server racks" },
            { ...blogImage(blogRansomwareImg, blogRansomwareImg480, blogRansomwareImg800), label: "RANSOMWARE", text: "Files locked. Clock running.", alt: "Editorial illustration of a ransomware attack: chained server and locked files in a dark office" },
            { ...blogImage(blogPhishingImg, blogPhishingImg480, blogPhishingImg800), label: "PHISHING", text: "One click hands over the keys.", alt: "Editorial illustration of a phishing attack: a glowing hook over a laptop, envelope, keys and cards" },
          ].map((c) => (
            <figure key={c.label} className="bg-black">
              <a href="#/blog" aria-label={`${c.label} — read the latest threat news`} className="group block overflow-hidden">
                <img src={c.src} srcSet={c.srcSet} width={c.width} height={c.height}
                  sizes="(min-width: 640px) 373px, calc(100vw - 40px)"
                  alt={c.alt} loading="lazy" decoding="async"
                  className="blog-img aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
              </a>
              <figcaption className="flex items-baseline gap-3 px-4 py-3">
                <span className="font-mono2 text-[10px] tracking-[0.18em] text-[#ff6b00]">{c.label}</span>
                <span className="text-[13px] text-[var(--dim)]">{c.text}</span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- GDPR problems + the hefty fines, in plain English ---------- */
const GDPR_PROBLEMS = [
  {
    icon: P.eye, title: "Trackers fire before consent",
    text: "Data leaves before the visitor can accept or refuse.",
    tag: "GDPR Art. 5 & 7 · highest fine tier",
  },
  {
    icon: P.cookie, title: "Cookies and sessions left unprotected",
    text: "Cookies without Secure, HttpOnly, SameSite can be stolen.",
    tag: "GDPR Art. 32 · consent must be free",
  },
  {
    icon: P.file, title: "Privacy policy missing — or invented",
    text: "Missing or invented policy. Regulators check this first.",
    tag: "GDPR Art. 13–14 · highest fine tier",
  },
  {
    icon: P.shield, title: "Weak technical security",
    text: "No HTTPS everywhere, missing security headers (CSP, HSTS), forms posting over plain HTTP, software versions announced to attackers. Article 32 requires security “appropriate to the risk” — an AI-built site with none of this switched on is hard to defend.",
    tag: "GDPR Art. 32 · up to €10M / 2%",
  },
  {
    icon: P.database, title: "Personal data exposed",
    text: "Names, emails, orders and messages sitting behind an open admin page, an unprotected API, or API keys pasted into frontend code where anyone can read them. One leak turns a website flaw into a data breach.",
    tag: "GDPR Art. 5 & 32 · breach duties follow",
  },
  {
    icon: P.bell, title: "A breach reported late — or never",
    text: "If personal data is breached, the regulator must be told within 72 hours of becoming aware, and affected people informed when the risk is high. Silence, or discovering it months later because nobody was watching, makes the sanction worse.",
    tag: "GDPR Art. 33–34 · 72-hour clock",
  },
];

function GdprSection({ onCallback }: { onCallback: () => void }) {
  return (
    <section id="gdpr" aria-label="GDPR problems and fines explained" className="bg-[#0a0a0a]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]"><DecryptText text="02 · VIGILA GDPR" /></p>
        <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
          <span className="u-accent">GDPR</span> fines, plainly.
        </h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">
          Collect names, emails or cookies? GDPR applies: permission, transparency, protection.
        </p>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {GDPR_PROBLEMS.slice(0, 3).map((r, i) => (
            <Reveal key={r.title} delay={(i % 3) * 90} className="h-full">
              <article className="tc-card flex h-full flex-col p-7">
                <span className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-white/[0.03] text-[#ededed]"><I d={r.icon} size={22} /></span>
                <h3 className="font-display mt-4 text-lg font-medium">{r.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">{r.text}</p>
                <p className="font-mono2 mt-auto pt-4 text-xs text-[#ff9e45]">{r.tag}</p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* The two fine tiers — Article 83 ceilings */}
        <h3 className="font-display mt-12 text-2xl leading-tight">Two fine tiers</h3>
        <p className="mt-3 max-w-2xl leading-relaxed text-[var(--dim)]">
          Article 83 ceilings, whichever is higher. Documented diligence.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <article className="tc-card p-8">
            <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#a1a1a1]">TIER 1 · SECURITY</p>
            <p className="font-display mt-3 text-4xl font-medium md:text-5xl">€10M <span className="text-xl text-[var(--dim)]">or 2% of worldwide turnover</span></p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              Weak security, late breach notice (Art. 25, 32, 33).
            </p>
          </article>
          <article className="tc-card p-8">
            <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">TIER 2 · CONSENT &amp; RIGHTS</p>
            <p className="font-display mt-3 text-4xl font-medium md:text-5xl">€20M <span className="text-xl text-[var(--dim)]">or 4% of worldwide turnover</span></p>
            <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
              Trackers before consent, ignored rights (Art. 5, 7, 12–14).
            </p>
          </article>
        </div>
        <FineCalculator onCallback={onCallback} />
        {/* 2027: two more regimes */}
        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {TIMELINE.slice(1).map((t) => (
            <article key={t.law} className="tc-card p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-mono2 text-xs uppercase tracking-wider text-[#a1a1a1]">{t.date}</p>
                <p className="font-mono2 text-xs text-[var(--dim)]">{t.law}</p>
              </div>
              <p className="font-display mt-2 text-xl font-medium">{t.fine}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{t.text}</p>
              <p className="mt-3 text-xs text-[var(--dim)]">
                Source: <a className="text-[#a1a1a1] underline" href={t.source} target="_blank" rel="noreferrer">{t.sourceLabel}</a>
              </p>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          <a href="#scanner" className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
            <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Check my exposure free <I d={P.arrow} size={16} />
          </a>
          <button type="button" onClick={onCallback}
            className="flex items-center gap-2 rounded-[6px] border border-white/20 px-5 py-3.5 text-sm text-[#ededed] hover:border-[#ff6b00]/60">
            <I d={P.phone} size={16} /> Free callback
          </button>
        </div>
        <p className="mt-5 max-w-2xl text-xs leading-relaxed text-[#666666]">
          Not legal advice. Source:{" "}
          <a className="underline" href="https://iswlegal.com/gdpr/articles/article-83" target="_blank" rel="noreferrer">Article 83, fines</a>.
        </p>
      </div>
    </section>
  );
}

/* ---------- VIGILA Agent: installed for an authorized domain ----------
 * Not a downloadable file. The terminal is a live preview against
 * the real scanner; installation is an authorized enrollment saved
 * server-side (requestAgentInstall) and provisioned by a specialist:
 * GDPR-specialist analysis, domain vulnerability discovery and
 * every flaw intercepted into one prioritized fix queue. */
type AgentScope = "gdpr" | "vulnerabilities" | "fix-queue";
type AgentInstallResult = ApiResponse<typeof api, "requestAgentInstall">;

const AGENT_SCOPES: Array<{ id: AgentScope; icon: string; title: string; desc: string }> = [
  {
    id: "gdpr", icon: P.scale, title: "GDPR specialist analysis",
    desc: "Privacy policy read in full (Art. 13), consent quality, trackers before consent, transfers abroad, cookie inventory.",
  },
  {
    id: "vulnerabilities", icon: P.bug, title: "Domain vulnerabilities",
    desc: "Headers, encryption, cookies, forms, exposed secrets, third parties and DNS/email anti-spoofing across the domain.",
  },
  {
    id: "fix-queue", icon: P.wrench, title: "Every flaw, queued to correct",
    desc: "Each flaw intercepted lands in one prioritized fix queue: evidence, GDPR article and the exact correction.",
  },
];

function AgentSection({ scan }: { scan: Scan | null }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [domain, setDomain] = useState("");
  const [stack, setStack] = useState("");
  const [scopes, setScopes] = useState<AgentScope[]>(["gdpr", "vulnerabilities", "fix-queue"]);
  const [cadence, setCadence] = useState<"continuous" | "daily" | "weekly">("continuous");
  const [authorized, setAuthorized] = useState(false);
  const [consent, setConsent] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AgentInstallResult | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scan?.ok && scan.domain) setDomain((d) => d || scan.domain);
  }, [scan]);

  const mut = useMutation({
    mutationFn: (args: Parameters<typeof api.requestAgentInstall>[0]) => api.requestAgentInstall(args),
    onSuccess: (res) => { setResult(res); setError(""); },
    onError: (e) => setError(e instanceof Error ? e.message : "Installation request failed. Try again."),
  });

  const openInstall = (nextDomain: string) => {
    setDomain(nextDomain);
    setResult(null);
    formRef.current?.scrollIntoView({ behavior: reducedMotion() ? "auto" : "smooth", block: "center" });
    window.setTimeout(() => nameRef.current?.focus({ preventScroll: true }), reducedMotion() ? 0 : 450);
  };

  const toggleScope = (id: AgentScope) =>
    setScopes((prev) => (prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]));

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError("Enter your name so the specialist knows who authorized the installation."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Enter a valid email address for the installation updates."); return; }
    if (!domain.trim().includes(".")) { setError("Enter the domain to install the agent on, for example yourcompany.com."); return; }
    if (scopes.length === 0) { setError("Choose at least one agent scope: GDPR analysis, domain vulnerabilities or the fix queue."); return; }
    if (!authorized) { setError("Confirm you own this domain or are authorized to audit it."); return; }
    if (!consent) { setError("Tick the consent box so we may contact you to provision the agent."); return; }
    setError("");
    mut.mutate({
      name: name.trim(),
      email: email.trim(),
      domain: domain.trim(),
      scopes,
      cadence,
      stack: stack.trim() || undefined,
      authorized: true,
      consent: true,
    });
  };

  const inputCls = "w-full rounded-[12px] border border-white/10 bg-[#0a0a0a] px-4 py-3 text-base text-[var(--text)] placeholder:text-[#666666] outline-none transition-colors hover:border-[#ff6b00]/50 focus:border-[#ff6b00]";
  const labelCls = "mb-1.5 block text-sm font-medium text-[var(--dim)]";

  return (
    <section id="agent" aria-label="Install the VIGILA Agent on your domain" className="relative overflow-hidden bg-[#000000]">
      <GlyphBackground />
      <div className="relative shell section-pad">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">[04] // VIGILA AGENT</p>
            <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
              Install the agent. Intercept every flaw.
            </h2>
          </div>
          <AsciiBanner size="md" />
        </div>
        <p className="mt-4 max-w-2xl leading-relaxed text-[var(--dim)]">
          The VIGILA Agent is <strong className="font-medium text-[var(--text)]">not a downloadable file</strong>.
          It is installed for a domain you own or may audit, after authorization checks — then it runs the
          GDPR-specialist analysis, finds the vulnerabilities across your domain and intercepts every flaw
          into one prioritized queue of corrections. Preview it live in the terminal, then enroll your domain.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {AGENT_SCOPES.map((s) => (
            <article key={s.id} className="tc-card p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-[6px] border border-[#ff6b00]/40 text-[#ff6b00]">
                <I d={s.icon} size={19} />
              </span>
              <h3 className="font-display mt-4 text-lg">{s.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{s.desc}</p>
            </article>
          ))}
        </div>

        <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="min-w-0">
            <AgentTerminal lastScan={scan} onInstall={openInstall} />
            <p className="font-mono2 mt-4 text-[11px] leading-relaxed tracking-[0.12em] text-[#666666]">
              NO PUBLIC DOWNLOAD · AUTHORIZATION VERIFIED FIRST · 45 PASSIVE CHECKS · PASSIVE ONLY, DOMAINS YOU OWN OR MAY AUDIT
            </p>
          </div>

          <form
            ref={formRef}
            id="agent-install-form"
            onSubmit={submit}
            noValidate
            aria-label="Install the VIGILA Agent on your domain"
            className="tc-card scroll-mt-28 p-5 sm:p-7"
          >
            <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">AGENT INSTALLATION</p>
            <h3 className="font-display mt-3 text-2xl">Install on your domain</h3>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Enroll the domain. A specialist verifies authorization, provisions the agent and starts the
              first GDPR + vulnerability sweep. Nothing to download, nothing exposed publicly.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="agent-name" className={labelCls}>Your name</label>
                <input id="agent-name" ref={nameRef} {...FIELDS.requestAgentInstall.name} autoComplete="name"
                  placeholder="Alex Smith" value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="agent-email" className={labelCls}>Work email</label>
                <input id="agent-email" {...FIELDS.requestAgentInstall.email} type="email" autoComplete="email"
                  placeholder="alex@yourcompany.com" value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
              </div>
              <div>
                <label htmlFor="agent-domain" className={labelCls}>Domain to protect</label>
                <input id="agent-domain" {...FIELDS.requestAgentInstall.domain} type="text" inputMode="url"
                  autoCapitalize="none" autoCorrect="off" placeholder="yourcompany.com"
                  value={domain} onChange={(e) => setDomain(e.target.value)} className={`${inputCls} font-mono2`} />
              </div>
              <div>
                <label htmlFor="agent-stack" className={labelCls}>Stack <span className="text-[#666666]">(optional)</span></label>
                <input id="agent-stack" {...FIELDS.requestAgentInstall.stack} placeholder="WordPress, Shopify, Next.js…"
                  value={stack} onChange={(e) => setStack(e.target.value)} className={inputCls} />
              </div>
            </div>

            <fieldset className="mt-6">
              <legend className={labelCls}>Agent scope</legend>
              <div className="space-y-2">
                {AGENT_SCOPES.map((s) => {
                  const on = scopes.includes(s.id);
                  return (
                    <label key={s.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-[12px] border px-4 py-3 transition-colors ${on ? "border-[#ff6b00]/60 bg-[#ff6b00]/[0.06]" : "border-white/10 bg-[#0a0a0a] hover:border-white/25"}`}>
                      <input type="checkbox" checked={on} onChange={() => toggleScope(s.id)}
                        aria-label={s.title} className="mt-1 h-4 w-4 shrink-0 accent-[#ff6b00]" />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium">{s.title}</span>
                        <span className="mt-0.5 block text-[13px] leading-relaxed text-[var(--dim)]">{s.desc}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <fieldset className="mt-5">
              <legend className={labelCls}>Watch cadence</legend>
              <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="Watch cadence">
                {([
                  ["continuous", "Continuous"],
                  ["daily", "Daily"],
                  ["weekly", "Weekly"],
                ] as const).map(([value, label]) => (
                  <label key={value}
                    className={`flex min-h-11 cursor-pointer items-center justify-center rounded-[12px] border px-2 text-sm font-medium transition-colors ${cadence === value ? "border-[#ff6b00]/70 bg-[#ff6b00]/[0.08] text-white" : "border-white/10 bg-[#0a0a0a] text-[var(--dim)] hover:border-white/25"}`}>
                    <input type="radio" name="agent-cadence" value={value} checked={cadence === value}
                      onChange={() => setCadence(value)} className="sr-only" />
                    {label}
                  </label>
                ))}
              </div>
            </fieldset>

            <div className="mt-5 space-y-2.5 text-sm leading-relaxed text-[var(--dim)]">
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={authorized} onChange={(e) => setAuthorized(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#ff6b00]" />
                <span>I own this domain or I am authorized to audit it and install the agent on it.</span>
              </label>
              <label className="flex cursor-pointer items-start gap-3">
                <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#ff6b00]" />
                <span>Contact me to verify authorization and provision the agent. No marketing without separate consent.</span>
              </label>
            </div>

            {error && (
              <p role="alert" className="mt-4 rounded-[12px] border border-[#ff6b00]/50 bg-[#ff6b00]/[0.07] px-4 py-3 text-sm text-[#ededed]">
                {error}
              </p>
            )}

            <button type="submit" disabled={mut.isPending}
              className="tc-btn-primary mt-6 flex h-12 w-full items-center justify-center gap-2 px-6 text-base disabled:opacity-60">
              {mut.isPending ? "Enrolling domain…" : "Install VIGILA Agent"} <I d={P.arrow} size={17} />
            </button>
            <p className="font-mono2 mt-3 text-center text-[10.5px] tracking-[0.14em] text-[#666666]">
              INSTALLED FOR YOUR DOMAIN — NEVER A PUBLIC DOWNLOAD
            </p>

            {result && (
              <div aria-live="polite" className="rise mt-6 rounded-[12px] border border-[#ff6b00]/50 bg-black px-5 py-5">
                <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">ENROLLMENT QUEUED</p>
                <p className="font-display mt-2 text-xl">
                  {result.domain} <span className="font-mono2 text-sm text-[var(--dim)]">· {result.reference}</span>
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">
                  Status: <span className="text-[var(--text)]">queued for specialist provisioning</span> — the agent
                  activates after authorization verification, not instantly.
                </p>
                <ol className="mt-4 space-y-2 text-sm leading-relaxed text-[var(--dim)]">
                  {result.nextSteps.map((step, i) => (
                    <li key={step} className="flex gap-2.5">
                      <span className="font-mono2 shrink-0 text-[#ff6b00]">{String(i + 1).padStart(2, "0")}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
                <button type="button"
                  onClick={() => { setResult(null); setDomain(""); setAuthorized(false); }}
                  className="mt-5 text-sm font-medium text-[#ededed] underline decoration-[#ff6b00] underline-offset-4">
                  Install on another domain →
                </button>
              </div>
            )}
          </form>
        </div>

        <div className="mt-8 grid gap-4 lg:grid-cols-2">
          <SecurityRadar categoryCounts={scan?.ok ? scan.categoryCounts : null} />
          <RiskSparkline />
        </div>
      </div>
    </section>
  );
}

/** Weekly threat brief: secondary button + popover (never auto-opens). */
function ThreatBriefButton({ variant = "footer" }: { variant?: "footer" | "hero" }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [marketing, setMarketing] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const mut = useMutation({
    mutationFn: (args: Parameters<typeof api.submitLead>[0]) => api.submitLead(args),
    onSuccess: () => { setOpen(false); setDone(true); },
    onError: (e) => setError(e instanceof Error ? e.message : "Something went wrong. Try again."),
  });
  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    panel?.querySelector<HTMLElement>("input")?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab" && panel) {
        const focusables = Array.from(panel.querySelectorAll<HTMLElement>("button, input, [href]")).filter((el) => !el.hasAttribute("disabled"));
        if (!focusables.length) return;
        const first = focusables[0]!;
        const last = focusables[focusables.length - 1]!;
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open ]);
  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) { setError("Enter a valid email address."); return; }
    if (!marketing) { setError("Tick the consent box so we may email you the brief."); return; }
    setError("");
    mut.mutate({ email: email.trim(), source: "threat-brief", consent: true, marketingConsent: true, message: "Weekly threat brief subscription" });
  };
  return (
    <>
      <button type="button" onClick={() => { setDone(false); setOpen(true); }} aria-haspopup="dialog"
        className={variant === "hero"
          ? "flex h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-white/20 bg-black/50 px-7 text-base font-medium text-[#ededed] transition-colors hover:border-[#ff6b00]/60 hover:bg-[#161616] sm:w-52"
          : "flex w-full max-w-full items-center gap-2 whitespace-normal rounded-[6px] border border-[rgba(255,255,255,0.28)] bg-[#0a0a0a]/85 px-4 py-3 text-left text-sm font-medium leading-snug hover:border-[#ff6b00]/60"}>
        <I d={P.file} size={16} /> {variant === "hero" ? "Threat brief" : "Get the weekly threat brief"}
      </button>
      {done && (
        <span role="status" className="flex items-center gap-2 text-sm text-[#ededed]">
          <span className="text-[#ff6b00]"><I d={P.check} size={15} /></span>
          You are in — first brief lands this week.
        </span>
      )}
      {open && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
          onClick={() => setOpen(false)}>
          <div ref={panelRef} role="dialog" aria-modal="true" aria-label="Threat brief"
            className="rise w-full max-w-md rounded-t-[6px] border border-white/15 bg-[#0a0a0a] p-6 pb-safe sm:rounded-[6px]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#666666]">VIGILA / THREAT BRIEF</p>
              <button type="button" aria-label="Close" onClick={() => setOpen(false)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15"><I d={P.x} size={16} /></button>
            </div>
            <h2 className="font-display mt-3 text-2xl font-medium">Threat brief</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              One weekly email: new AI-builder flaws, GDPR and 2027 changes, and the fixes that close them. Plain English, five minutes.
            </p>
            <form className="mt-5" onSubmit={submit} noValidate>
              <label className="text-sm font-medium" htmlFor="threat-email">Email</label>
              <input id="threat-email" {...FIELDS.submitLead.email} type="email" autoComplete="email"
                placeholder="name@yourcompany.com" value={email} onChange={(e) => setEmail(e.target.value)}
                className="mt-1.5 w-full rounded-[6px] border border-white/15 bg-black px-4 py-3 text-base text-[#ededed] placeholder:text-[#666666] outline-none focus:border-[#ff6b00]/60" />
              <label className="mt-4 flex cursor-pointer items-start gap-3 text-sm text-[var(--dim)]">
                <input type="checkbox" aria-label="Yes, email me the weekly threat brief" checked={marketing} onChange={(e) => setMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4 shrink-0 accent-[#ededed]" />
                <span>Yes, email me the weekly threat brief. Separate marketing consent — unsubscribe anytime.</span>
              </label>
              {error && <p role="alert" className="mt-3 text-sm text-[#ededed]">{error}</p>}
              <button type="submit" disabled={mut.isPending}
                className="mt-5 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black disabled:opacity-60">
                {mut.isPending ? "Subscribing…" : "Subscribe"} <I d={P.arrow} size={16} />
              </button>
              <p className="mt-3 text-center text-xs text-[#666666]">Weekly. No spam. Unsubscribe anytime.</p>
              <button type="button" onClick={() => setOpen(false)}
                className="mt-2 w-full py-2 text-center text-sm text-[var(--dim)] underline-offset-4 hover:text-[#ededed] hover:underline">
                No thanks, my site is already secure.
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


/* ---------- Live scan progress: honest animation over the real fetch ----------
   Progress is an estimate from elapsed time, capped below 100% until the
   real result lands; the score itself only ever comes from the server. */
const SCAN_STEPS = [
  "HTTPS & encryption", "HTTP redirect chain", "www / apex twin", "HSTS",
  "Content-Security-Policy", "Clickjacking", "X-Content-Type-Options",
  "Referrer-Policy", "Permissions-Policy", "Cross-origin isolation",
  "CORS policy", "Cache safety", "Compression & HTTP/2-3", "HTTP methods",
  "Cookies, per-cookie", "Technology disclosure", "Outdated libraries",
  "Third-party inventory", "Iframes & sandbox", "Third-party scripts (SRI)",
  "Mixed content", "Forms & destinations", "Privacy policy (verified)",
  "Terms & cookie policy", "Cookie consent", "Trackers & recording",
  "Exposed secrets", "HTML comments", "Source maps", "Directory listing",
  "robots.txt & sitemap", "security.txt", "DNS SPF", "DNS DMARC",
  "DNS MX", "DNS CAA", "Subdomain takeover",
  "Privacy policy content (Art. 13)", "Rights contact", "Consent quality",
  "Transfers abroad", "Data minimisation", "Marketing consent",
  "Cookie inventory", "Controller identity",
];

export const SCAN_MIN_MS = 30_000;

function ScanProgress({ domain, startedAt, preview }: { domain: string; startedAt: number; preview: Scan | null }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    const iv = setInterval(() => setTick((n) => n + 1), 200);
    return () => clearInterval(iv);
  }, []);
  const elapsedMs = Math.max(0, Date.now() - startedAt);
  const elapsed = elapsedMs / 1000;
  // The 45 real checks are walked through over a minimum of 30s so
  // each step can be read; if the real fetch takes longer, progress
  // holds below 100% and follows the real wait. The score itself
  // only ever comes from the server.
  const progress = Math.min(97, Math.floor((elapsedMs / SCAN_MIN_MS) * 100));
  const activeStep = Math.min(SCAN_STEPS.length - 1, Math.floor((elapsedMs / SCAN_MIN_MS) * SCAN_STEPS.length));
  const estimateLeft = Math.max(0, Math.ceil(SCAN_MIN_MS / 1000 - elapsed));
  // Teaser findings surface one by one as the steps advance (real
  // rows from the server result, locked ones stay locked).
  const previewProblems = preview?.ok ? preview.findings.filter((f) => f.status !== "pass") : [];
  const surfaced = previewProblems.slice(0, Math.floor(Math.min(1, elapsedMs / SCAN_MIN_MS) * previewProblems.length));
  const lines = [
    `$ vigila scan ${domain}`,
    "> resolving host, validating public address …",
    ...SCAN_STEPS.slice(0, activeStep).map((s) => `> ${s.toLowerCase()} … checked`),
    `> ${SCAN_STEPS[activeStep]?.toLowerCase()} … checking`,
  ].slice(-6);

  return (
    <div className="relative px-5 py-8 sm:px-6" role="status" aria-label={`Scanning ${domain}, about ${progress} percent, ${elapsed.toFixed(1)} seconds elapsed`}>
      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 overflow-hidden" aria-hidden="true">
        <div className="scanline h-8 bg-gradient-to-b from-transparent via-[#ff6b00]/25 to-transparent" />
      </div>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">● LIVE SCAN — 45 CHECKS, STEP BY STEP</p>
          <p className="font-display mt-2 text-6xl font-medium leading-none tabular-nums">
            {progress}<span className="font-mono2 ml-1 align-middle text-sm font-normal text-[var(--dim)]">% · score forming</span>
          </p>
        </div>
        <div className="font-mono2 text-right text-xs leading-5 text-[var(--dim)]">
          <p>ELAPSED <span className="text-base text-[#ededed] tabular-nums">{elapsed.toFixed(1)}s</span></p>
          <p>{estimateLeft > 0
            ? <>EST. <span className="text-[#ededed]">~{estimateLeft}s</span> LEFT</>
            : "STILL WORKING — REAL SITE, REAL WAIT"}</p>
          <p>STEP <span className="text-[#ededed] tabular-nums">{activeStep + 1}/{SCAN_STEPS.length}</span></p>
        </div>
      </div>
      <div className="mt-5 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]" role="progressbar"
        aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100} aria-label="Scan progress estimate">
        <div className="h-full rounded-full bg-[#ff6b00] transition-all duration-150" style={{ width: `${progress}%` }} />
      </div>
      <p className="mt-3 break-all text-sm text-[var(--dim)]">
        Intensive scan of <span className="font-mono2 text-[#ededed]">{domain}</span> — 45 real passive checks: site, headers, secrets, legal pages and DNS. Automated scanners probe new sites within hours.
      </p>

      <ol className="mt-6 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px] sm:grid-cols-3 lg:grid-cols-4" aria-label={`${SCAN_STEPS.length} intensive checks running`}>
        {SCAN_STEPS.map((step, i) => (
          <li key={step} className={`flex items-center gap-2 transition-colors duration-300 ${
            i < activeStep ? "text-[#ededed]" : i === activeStep ? "text-[#ff9e45]" : "text-[#555555]"}`}>
            <span aria-hidden="true" className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border text-[9px] ${
              i < activeStep ? "border-[#ff6b00] bg-[#ff6b00] text-black" : i === activeStep ? "pulse-dot border-[#ff6b00] text-[#ff6b00]" : "border-white/15"}`}>
              {i < activeStep ? "✓" : i + 1}
            </span>
            <span className="leading-tight">{step}</span>
          </li>
        ))}
      </ol>

      {preview?.ok && preview.problems > 0 && (
        <div className="mt-6 border border-white/10" aria-label={`${surfaced.length} problems surfaced so far`}>
          <p className="font-mono2 flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-[11px] tracking-[1.98px] text-[var(--dim)]">
            <span>PROBLEMS SURFACED SO FAR</span>
            <span className="text-[#ff6b00] tabular-nums">{surfaced.length}</span>
          </p>
          <ul className="max-h-44 divide-y divide-white/[0.06] overflow-hidden">
            {surfaced.map((f) => (
              <li key={f.id} className="rise flex items-center gap-3 px-4 py-2.5 text-sm">
                <span className={`font-mono2 shrink-0 text-xs ${f.severity === "critical" || f.severity === "high" ? "text-[#ff6b00]" : "text-[#a1a1a1]"}`}>
                  {f.severity === "critical" || f.severity === "high" ? "[FAIL]" : "[WARN]"}
                </span>
                {f.locked ? (
                  <>
                    <span aria-hidden="true" className="h-3 flex-1 rounded bg-white/15 blur-[3px]" />
                    <span className="flex shrink-0 items-center gap-1.5 text-[#a1a1a1]"><I d={P.lock} size={13} /><span className="font-mono2 text-[10px] uppercase tracking-[0.14em]">{f.category}</span></span>
                  </>
                ) : (
                  <span className="flex-1">{f.title} <span className="font-mono2 text-[10px] uppercase tracking-[0.14em] text-[#666666]">· example</span></span>
                )}
                <span className={`font-mono2 shrink-0 rounded-[6px] border px-2 py-0.5 text-[11px] uppercase ${sevStyle[f.severity]}`}>{f.severity}</span>
              </li>
            ))}
            {surfaced.length === 0 && <li className="px-4 py-3 text-sm text-[var(--dim)]">Collecting findings…</li>}
          </ul>
        </div>
      )}

      <div aria-hidden="true" className="ssh-screen font-mono2 mt-6 border border-white/10 px-4 py-3 text-[12px] leading-5 text-[#a1a1a1]">
        <div className="mb-3 border-b border-white/[0.07] pb-3">
          <CliBanner title="VIGILA SCAN" sub="45 PASSIVE CHECKS · LIVE" />
        </div>
        {lines.map((l, i) => (
          <div key={`${i}-${l}`} className={i === lines.length - 1 ? "text-[#ededed]" : undefined}>
            {l.startsWith("$") ? (
              <KaliCmdLine text={l} caret={i === lines.length - 1} />
            ) : (
              <p>
                <AnsiLine text={l} />
                {i === lines.length - 1 && <TermCaret />}
              </p>
            )}
          </div>
        ))}
      </div>
      <p className="font-mono2 mt-4 text-[11px] tracking-[1.4px] text-[#666666]">
        FULL ANALYSIS TAKES AT LEAST 30 SECONDS — SCORE AND COUNTS ARE REAL, DETAILS UNLOCK ON YOUR SPECIALIST CALL
      </p>
    </div>
  );
}

/* ---------- Completed fixes / documented outcomes ----------
   Outcome types the service delivers, described generically.
   No invented clients, names, quotes, fines avoided or numbers:
   verified client reviews will be published here only with the
   client's written consent. */
const OUTCOMES = [
  {
    icon: P.eye, title: "Trackers held until consent",
    before: "Analytics and ad pixels firing on page load, before any choice.",
    after: "Consent gate blocks every tracker until explicit acceptance; reject as easy as accept.",
    proof: "Re-scan: 0 trackers before consent · GDPR Art. 5 & 7",
  },
  {
    icon: P.shield, title: "Security headers switched on",
    before: "No CSP, no HSTS, pages frameable by other sites.",
    after: "Full header set for the stack: restrictive CSP, HSTS, clickjacking and nosniff protection.",
    proof: "Before/after header report · GDPR Art. 32",
  },
  {
    icon: P.cookie, title: "Cookies and sessions hardened",
    before: "Session cookies missing Secure, HttpOnly or SameSite flags.",
    after: "Every session cookie flagged and verified; sessions no longer readable by injected scripts.",
    proof: "Cookie audit in the fix report · GDPR Art. 32",
  },
  {
    icon: P.file, title: "Legal pages that match reality",
    before: "Missing, copied or placeholder privacy and cookie policies.",
    after: "Real privacy, cookie and terms pages describing what the site actually does.",
    proof: "Pages live and linked site-wide · GDPR Art. 13–14",
  },
  {
    icon: P.key, title: "Secrets out of the frontend",
    before: "API keys and tokens readable in the public page source.",
    after: "Exposed secrets rotated and moved server-side; frontend carries none.",
    proof: "Secret scan clean on re-check · GDPR Art. 32",
  },
  {
    icon: P.scan, title: "Re-scan proof, in writing",
    before: "A site that looked finished, with no evidence of its real state.",
    after: "Score, findings closed and GDPR article behind each fix — documented before and after.",
    proof: "Signed before/after report · GDPR Art. 5(2) accountability",
  },
];

function OutcomesSection({ onCallback }: { onCallback: () => void }) {
  return (
    <section id="results" aria-label="Completed fixes and documented outcomes" className="border-b border-[rgba(255,255,255,0.1)] bg-[#0a0a0a]">
      <div className="shell section-pad">
        <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">RESULTS</p>
        <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
          Completed fixes. <span className="u-accent">Documented outcomes.</span>
        </h2>
        <p className="mt-4 max-w-2xl leading-relaxed text-[var(--dim)]">
          We do not publish invented clients, quotes or numbers. These are the outcome types a
          completed VIGILA fix delivers — each one closed with a re-scan and a written
          before/after report you keep. Verified client reviews will appear here only with the
          client’s written consent.
        </p>
        <div className="mt-10 grid gap-px border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {OUTCOMES.map((r, i) => (
            <Reveal key={r.title} delay={(i % 3) * 90} className="h-full">
              <article className="flex h-full flex-col bg-black p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-white/[0.03] text-[#ededed]"><I d={r.icon} size={22} /></span>
                <h3 className="font-display mt-4 text-lg font-medium">{r.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[var(--dim)]">
                  <span className="font-mono2 text-[11px] tracking-[1.4px] text-[#666666]">BEFORE&nbsp;</span>{r.before}
                </p>
                <p className="mt-2 text-sm leading-relaxed">
                  <span className="font-mono2 text-[11px] tracking-[1.4px] text-[#ff6b00]">AFTER&nbsp;</span>{r.after}
                </p>
                <p className="font-mono2 mt-auto flex items-center gap-2 pt-4 text-xs text-[#a1a1a1]">
                  <span className="text-[#ff6b00]"><I d={P.check} size={14} /></span>{r.proof}
                </p>
              </article>
            </Reveal>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <a href="#scanner" className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
            <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Get your before picture free <I d={P.arrow} size={16} />
          </a>
          <button type="button" onClick={onCallback}
            className="flex items-center gap-2 rounded-[6px] border border-white/20 px-5 py-3.5 text-sm text-[#ededed] hover:border-[#ff6b00]/60">
            <I d={P.phone} size={16} /> Book a specialist call — free
          </button>
        </div>
        <p className="mt-5 max-w-2xl text-xs leading-relaxed text-[#666666]">
          Outcomes describe the work and its proof, not a promise about regulators or attackers:
          no service can guarantee a fine or a breach will never happen. What you get is the fix,
          the documentation, and monitoring that catches the next flaw early.
        </p>
      </div>
    </section>
  );
}

export function App() {
  // Brand favicon: the orange V, set from the bundled asset so it
  // resolves inside the space's own routes.
  useEffect(() => {
    for (const rel of ["icon", "apple-touch-icon"]) {
      let link = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
      if (!link) {
        link = document.createElement("link");
        link.rel = rel;
        document.head.appendChild(link);
      }
      link.type = "image/png";
      link.setAttribute("sizes", "512x512");
      link.href = vigilaFavicon;
    }
    // OG/Twitter image from the bundled asset, so the meta points at a
    // published file, never at a source path.
    for (const [attr, key] of [["property", "og:image"], ["name", "twitter:image"]] as const) {
      let meta = document.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
      if (!meta) {
        meta = document.createElement("meta");
        meta.setAttribute(attr, key);
        document.head.appendChild(meta);
      }
      meta.content = new URL(vigilaOg, window.location.href).href;
    }
  }, []);
  const [domain, setDomain] = useState("");
  const [domainError, setDomainError] = useState("");
  const [scan, setScan] = useState<Scan | null>(null);
  const [scanPreview, setScanPreview] = useState<Scan | null>(null);
  const [legal, setLegal] = useState<string | null>(null);
  const [cookieChoice, setCookieChoice] = useState<string | null>(() => {
    try { return localStorage.getItem("vigila-cookie"); } catch { return null; }
  });
  const [leadDone, setLeadDone] = useState(false);
  const [leadError, setLeadError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", website: "", plan: "Guard", message: "", consent: false, marketing: false });
  const [exitOpen, setExitOpen] = useState(false);
  const [exitMode, setExitMode] = useState<"email" | "callback">("email");
  const [exitPhone, setExitPhone] = useState("");
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [page, setPage] = useState<PageId>(() => pageFromHash());
  const [lang, setLangState] = useState<Lang>(() => {
    const l = initialLang();
    persistLang(l);
    return l;
  });
  const setLang = (l: Lang) => { persistLang(l); setLangState(l); };
  const [langBusy, setLangBusy] = useState(false);
  useEffect(() => {
    persistLang(lang);
    if (lang !== "de") return;
    return startGermanTranslator(setLangBusy);
  }, [lang]);
  useEffect(() => {
    const scrollToId = (id: string) => {
      const el = document.getElementById(id);
      if (el) { el.scrollIntoView({ behavior: "smooth" }); return true; }
      return false;
    };
    const onHash = () => {
      const h = window.location.hash.replace(/^#/, "").toLowerCase();
      if (h.startsWith("/")) {
        const name = h.split("/").filter(Boolean)[0] ?? "";
        if (!PAGES.some((pg) => pg.id === name)) {
          window.location.hash = "#top"; // unknown page -> landing top
          return;
        }
        if (window.location.hash !== `#/${name}`) {
          window.location.hash = `#/${name}`; // canonical route
          return;
        }
        setPage(pageFromHash());
        setMenuOpen(false);
        requestAnimationFrame(() => window.scrollTo({ top: 0 }));
        return;
      }
      const mapped = LEGACY_ANCHORS[h];
      if (mapped) { window.location.hash = `#/${mapped}`; return; }
      const alias = LANDING_ALIASES[h];
      if (alias) { window.location.hash = `#${alias}`; return; }
      if (!h || h === "top") {
        setPage("landing");
        setMenuOpen(false);
        requestAnimationFrame(() => window.scrollTo({ top: 0 }));
        return;
      }
      /* Anchor that exists on the current page (Docs headings,
         landing sections): stay on this page and scroll to it. */
      if (scrollToId(h)) { setMenuOpen(false); return; }
      /* Landing section linked from a sub-page: go landing, then
         scroll once it has rendered. Unknown anchor: landing top. */
      setPage("landing");
      setMenuOpen(false);
      requestAnimationFrame(() => {
        if (!scrollToId(h)) {
          window.setTimeout(() => { if (!scrollToId(h)) window.scrollTo({ top: 0 }); }, 120);
        }
      });
    };
    window.addEventListener("hashchange", onHash);
    onHash(); // canonicalize a legacy/unknown hash on first load
    return () => window.removeEventListener("hashchange", onHash);
  }, []);
  // Mobile nav menu: Esc closes it.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setMenuOpen(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);
  const [exitEmail, setExitEmail] = useState("");
  const reportRef = useRef<HTMLDivElement>(null);
  const [scanStartedAt, setScanStartedAt] = useState(0);
  const [scanPopup, setScanPopup] = useState<Scan | null>(null);

  const scanMut = useMutation({
    mutationFn: async (d: string) => {
      // Real fetch, walked through over a minimum of 30 seconds: the
      // steps advance on a fixed schedule, teaser findings surface as
      // they go, and a slower real fetch simply extends the wait.
      const started = Date.now();
      const res = await api.scanSite({ domain: d });
      setScanPreview(res);
      const remaining = SCAN_MIN_MS - (Date.now() - started);
      if (remaining > 0) await new Promise((r) => setTimeout(r, remaining));
      return res;
    },
    onSuccess: (res) => {
      setScan(res);
      setScanPreview(null);
      if (res.ok) {
        setForm((f) => ({ ...f, website: f.website || res.domain }));
        setScanPopup(res); // result alert, once per scan
      }
      setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 80);
    },
    onError: () => setDomainError("The check failed. Please try again in a few seconds."),
  });

  const leadMut = useMutation({
    mutationFn: (args: Parameters<typeof api.submitLead>[0]) => api.submitLead(args),
    onSuccess: () => { setLeadDone(true); setLeadError(""); setExitOpen(false); },
    onError: () => setLeadError("Sending failed. Check your details and try again."),
  });

  const runScan = (e: FormEvent) => {
    e.preventDefault();
    const d = domain.trim();
    if (!d || !d.includes(".")) {
      setDomainError("Enter your website domain, for example yourcompany.com");
      return;
    }
    setDomainError("");
    setScanPreview(null);
    setScanPopup(null);
    setScanStartedAt(Date.now());
    scanMut.mutate(d);
    setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 60);
  };

  const submitForm = (e: FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.includes("@")) {
      setLeadError("Enter your name and a valid email so we can unlock your full findings.");
      return;
    }
    if (!form.consent) {
      setLeadError("We need your consent to contact you about this request.");
      return;
    }
    setLeadError("");
    leadMut.mutate({
      name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim() || undefined,
      website: form.website.trim() || undefined, plan: form.plan, message: form.message.trim() || undefined,
      source: "form", consent: true, marketingConsent: form.marketing,
    });
  };

  const pickPlan = (plan: string) => {
    setForm((f) => ({ ...f, plan }));
    window.location.hash = "#/contact";
  };

  // Exit intent: once per session, desktop only, after a few seconds.
  useEffect(() => {
    if (leadDone) return;
    let armed = false;
    const t = setTimeout(() => { armed = true; }, 6000);
    const onLeave = (e: MouseEvent) => {
      if (!armed || e.clientY > 8) return;
      try {
        if (sessionStorage.getItem("vigila-exit")) return;
        sessionStorage.setItem("vigila-exit", "1");
      } catch { /* ignore */ }
      setExitOpen(true);
    };
    document.addEventListener("mouseleave", onLeave);
    return () => { clearTimeout(t); document.removeEventListener("mouseleave", onLeave); };
  }, [leadDone]);

  // Esc closes the scan-result alert.
  useEffect(() => {
    if (!scanPopup) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setScanPopup(null); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [scanPopup]);

  const chooseCookies = (choice: string) => {
    setCookieChoice(choice);
    try { localStorage.setItem("vigila-cookie", choice); } catch { /* ignore */ }
  };

  const downloadReport = async () => {
    if (!scan?.ok) return;
    const examples = scan.findings.filter((f) => !f.locked);
    const de = document.documentElement.lang === "de";
    // German report: categories, example-finding titles and severity
    // labels go through the same translation path as the page, so the
    // downloaded summary is fully German too.
    const sevDe: Record<string, string> = {
      critical: "KRITISCH", high: "HOCH", medium: "MITTEL", low: "NIEDRIG", ok: "OK",
    };
    let tr = new Map<string, string>();
    if (de) {
      const texts = [...new Set([
        ...scan.categoryCounts.map((c) => c.category),
        ...examples.flatMap((f) => [f.title, f.category]),
      ])].filter((t) => t.trim().length > 1);
      try {
        const out = await api.translateTexts({ texts });
        tr = new Map(texts.map((t, i) => [t, out.translations[i] ?? t]));
      } catch { /* fall back to source strings */ }
    }
    const t = (x: string) => tr.get(x) ?? x;
    const lines = de ? [
      `VIGILA — Zusammenfassung des Sicherheits-Scans für ${scan.domain}`,
      `Punktzahl: ${scan.score}/100 (Note ${scan.grade}) · Gefundene Probleme: ${scan.problems} von ${scan.meta.checks} intensiven Prüfungen (gewichtete Punktzahl)`,
      `Nach Schweregrad: ${scan.counts.critical} kritisch · ${scan.counts.high} hoch · ${scan.counts.medium} mittel · ${scan.counts.low} niedrig · ${scan.counts.ok} bestanden`,
      `Geprüft am ${scan.meta.scannedAt ? new Date(scan.meta.scannedAt).toLocaleString(uiLocale()) : ""}`,
      "",
      "Probleme nach Bereich:",
      ...scan.categoryCounts.filter((c) => c.problems > 0).map((c) => `- ${t(c.category)}: ${c.problems} von ${c.total} Prüfungen`),
      "",
      ...(examples.length ? ["Beispiel-Befunde:", ...examples.map((f) => `- [${sevDe[f.severity] ?? f.severity.toUpperCase()}] ${t(f.title)} (${t(f.category)})`), ""] : []),
      `${scan.lockedProblems} weitere ${scan.lockedProblems === 1 ? "Befund ist" : "Befunde sind"} in dieser Zusammenfassung gesperrt.`,
      "Die vollständigen Befunde — was jedes Problem ist, der Nachweis, der DSGVO-Artikel und die Behebung — gehen wir in Ihrem kostenlosen Gespräch mit einem Spezialisten durch, oder wir beheben sie für Sie mit dem Full Audit & Fix.",
      "",
      "Passive Prüfung öffentlicher Daten: kein Penetrationstest und keine Rechtsberatung.",
    ] : [
      `VIGILA — Security scan summary for ${scan.domain}`,
      `Score: ${scan.score}/100 (grade ${scan.grade}) · Problems found: ${scan.problems} of ${scan.meta.checks} intensive checks (weighted score)`,
      `By severity: ${scan.counts.critical} critical · ${scan.counts.high} high · ${scan.counts.medium} medium · ${scan.counts.low} low · ${scan.counts.ok} passing`,
      `Checked on ${scan.meta.scannedAt ? new Date(scan.meta.scannedAt).toLocaleString(uiLocale()) : ""}`,
      "",
      "Problems by area:",
      ...scan.categoryCounts.filter((c) => c.problems > 0).map((c) => `- ${c.category}: ${c.problems} of ${c.total} checks`),
      "",
      ...(examples.length ? ["Example findings:", ...examples.map((f) => `- [${f.severity.toUpperCase()}] ${f.title} (${f.category})`), ""] : []),
      `${scan.lockedProblems} further ${scan.lockedProblems === 1 ? "finding is" : "findings are"} locked in this summary.`,
      "The full findings — what each problem is, the evidence, the GDPR article and the fix — are walked through on your free specialist call, or fixed for you with the Full Audit & Fix service.",
      "",
      "Passive check on public data: not a penetration test and not legal advice.",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vigila-scan-summary-${scan.domain}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const inputCls = "w-full rounded-[12px] border border-white/10 bg-[#0a0a0a] px-4 py-3 text-base text-[var(--text)] placeholder:text-[#666666] outline-none transition-colors hover:border-[#ff6b00]/50 focus:border-[#ff6b00]";
  const labelCls = "mb-1.5 block text-sm font-medium text-[var(--dim)]";

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <SafeAreaTopScrim backgroundColor="var(--bg)" />
      <ScrollProgress />

      {/* Classic VIGILA navbar (screenshot version): exact logo left,
          section links centre, Free callback + Free scan right.
          Full-width black bar; hamburger below xl. */}
      <header className="fixed inset-x-0 top-0 z-40 border-b border-white/[0.08] bg-black/90 pt-safe backdrop-blur-md">
        <div className="flex h-[72px] w-full items-center justify-between gap-4 px-5 sm:px-8 lg:px-12">
          <a href="#top" onClick={() => setMenuOpen(false)} className="flex shrink-0 items-center" aria-label="VIGILA, back to top">
            <BrandLogo variant="nav" />
          </a>
          <nav aria-label="Pages" className="hidden items-center gap-1 lg:flex">
            {NAV_LINKS.map((link) => (
              <a key={link.href} href={link.href}
                aria-current={page === link.id ? "page" : undefined}
                className={`nav-link whitespace-nowrap px-2.5 py-2 text-[15px] transition-colors hover:text-white ${page === link.id ? "nav-link--active text-[#ff6b00]" : "text-[#ededed]"}`}>
                {link.label}
              </a>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-2.5">
            <LanguageSwitcher lang={lang} busy={langBusy} onChange={setLang} compact />
            <button type="button" onClick={() => setCallbackOpen(true)}
              className="hidden h-12 items-center gap-2 rounded-[12px] border border-white/25 bg-transparent px-5 text-[15px] font-medium text-[#ededed] transition-colors hover:border-[#ff6b00]/70 hover:bg-[#161616] sm:flex">
              <I d={P.phone} size={16} /> Free callback
            </button>
            <a href="#scanner"
              className="hidden h-12 items-center rounded-[12px] bg-[#ededed] px-5 text-[15px] font-medium text-black transition-colors hover:bg-white sm:flex">
              Free scan
            </a>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="mobile-menu"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="flex h-11 w-11 items-center justify-center rounded-[12px] border border-white/20 text-[#ededed] lg:hidden">
              <I d={menuOpen ? P.x : P.menu} size={20} />
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="mobile-menu" aria-label="Pages" className="rise max-h-[calc(100dvh-72px)] overflow-y-auto border-t border-white/[0.08] bg-black px-5 pb-6 pt-2 lg:hidden">
            <ul>
              {NAV_LINKS.map((link) => (
                <li key={link.href} className="border-b border-white/[0.07] last:border-b-0">
                  <a href={link.href} onClick={() => setMenuOpen(false)}
                    aria-current={page === link.id ? "page" : undefined}
                    className={`flex min-h-12 items-center justify-between py-2 text-base ${page === link.id ? "text-[#ff6b00]" : "text-[#ededed]"}`}>
                    {link.label}
                    <span className="text-[var(--dim)]"><I d={P.arrow} size={15} /></span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="mt-5 grid grid-cols-2 gap-2.5">
              <button type="button" onClick={() => { setMenuOpen(false); setCallbackOpen(true); }}
                className="flex min-h-12 items-center justify-center gap-2 rounded-[12px] border border-white/25 px-3 text-sm font-medium text-[#ededed]">
                <I d={P.phone} size={16} /> Free callback
              </button>
              <a href="#scanner" onClick={() => setMenuOpen(false)}
                className="flex min-h-12 items-center justify-center rounded-[12px] bg-[#ededed] px-3 text-sm font-medium text-black">
                Free scan
              </a>
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <span data-no-translate="" className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#666666]">Language / Sprache</span>
              <LanguageSwitcher lang={lang} busy={langBusy} onChange={setLang} />
            </div>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
              <a href="#faq" onClick={() => setMenuOpen(false)} className="py-1 text-sm text-[var(--dim)] hover:text-[#ededed]">FAQ</a>
              <a href="#/directory" onClick={() => setMenuOpen(false)} className="py-1 text-sm text-[var(--dim)] hover:text-[#ededed]">Directory</a>
            </div>
          </nav>
        )}
      </header>

      <main id="top" className="relative">
        {/* HERO + SCANNER — classic VIGILA layout over the ASCII field */}
        {page === "landing" && (
        <section id="scanner" className="relative overflow-hidden bg-[#000000]">
          {/* Main ASCII back in the hero, centred layout as the Muse
              preview: performative-ui AsciiHero bare/colorful, faded by a
              radial mask, spotlight follows cursor/touch. The Circuit
              Flash motion component now lives mid-landing
              (CircuitScannerSection). */}
          <VigilaAscii className="ascii-faded" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_68%_48%_at_50%_36%,rgba(0,0,0,0.46)_0%,rgba(0,0,0,0.22)_52%,transparent_76%),linear-gradient(180deg,rgba(0,0,0,0.28)_0%,transparent_24%,transparent_70%,rgba(10,10,10,0.45)_100%)]" />
          <div className="shell relative z-[5] pb-16 pt-36 text-center sm:pt-40 lg:pb-24 lg:pt-44">
            {/* Classic VIGILA hero (screenshot version): boxed orange
                eyebrow, mono headline, scan form, callback + threat
                brief. ASCII field behind, no second logo banner. */}
            <div className="relative mx-auto flex max-w-4xl flex-col items-center">
              <p className="hero-follow flex items-center gap-2.5 border border-white/[0.14] bg-black/60 px-4 py-2.5" style={{ animationDelay: "0.05s" }}>
                <span aria-hidden="true" className="h-2 w-2 shrink-0 bg-[#ededed]" />
                <span className="font-mono2 whitespace-nowrap text-[10px] font-medium tracking-[0.13em] text-[#ff6b00] sm:text-xs sm:tracking-[0.22em]">
                  <DecryptText text={lang === "de" ? "CYBERSICHERHEIT FÜR KI-GEBAUTE WEBSITES" : "CYBERSECURITY FOR AI-BUILT WEBSITES"} />
                </span>
              </p>
              <h1 className="font-mono2 mt-9 text-[1.85rem] font-medium leading-[1.28] tracking-tight text-[#ededed] sm:text-5xl sm:leading-[1.24] lg:text-[4rem] lg:leading-[1.22]">
                <span className="block">
                  <InkHeadline segments={lang === "de" ? [
                    { text: "Sehen Sie jede " },
                    { text: "Schwachstelle", cls: "u-red", glitch: true },
                  ] : [
                    { text: "See every " },
                    { text: "flaw", cls: "u-red", glitch: true },
                  ]} />
                </span>
                <span className="block">
                  <InkHeadline segments={[{ text: lang === "de" ? "bevor ein Angreifer" : "before an attacker" }]} />
                </span>
                <span className="block">
                  <InkHeadline segments={[{ text: lang === "de" ? "— oder eine Behörde —" : "— or a regulator —" }]} />
                </span>
                <span className="block">
                  <InkHeadline segments={[{ text: lang === "de" ? "sie findet." : "does." }]} />
                </span>
              </h1>
              <p className="hero-follow mx-auto mt-8 max-w-2xl text-base leading-relaxed text-[#d4d4d4] sm:text-lg" style={{ animationDelay: "0.52s" }}>
                Free scan. Real score. Senior fixes from €490/month.
              </p>

              <form onSubmit={runScan} className="hero-follow mt-12 w-full max-w-2xl text-left" style={{ animationDelay: "0.62s" }} noValidate>
                <label htmlFor="domain" className="font-mono2 mb-3 block text-sm leading-6 text-[#ededed]">
                  <span className="font-bold text-[#ff6b00]">$</span> vigila scan <span className="text-[var(--dim)]">{"// your website domain"}</span>
                  <span aria-hidden="true" className="caret ml-2 inline-block h-[1em] w-[0.55em] translate-y-[0.15em] bg-[#ff6b00]" />
                </label>
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="domain" {...FIELDS.scanSite.domain} type="text" inputMode="url" autoCapitalize="none" autoCorrect="off"
                    placeholder="yourcompany.com" value={domain} onChange={(e) => setDomain(e.target.value)}
                    className="font-mono2 h-14 w-full rounded-[12px] border border-white/[0.14] bg-black/80 px-5 text-base text-[var(--text)] placeholder:text-[#8a8a8a] outline-none transition-colors hover:border-[#ff6b00]/50 focus:border-[#ff6b00] sm:flex-1"
                    aria-describedby={domainError ? "domain-error" : undefined}
                  />
                  <button type="submit" disabled={scanMut.isPending}
                    className="flex h-14 shrink-0 items-center justify-center gap-2.5 rounded-[12px] bg-[#ededed] px-7 text-base font-medium text-black transition-colors hover:bg-white disabled:opacity-60">
                    <span aria-hidden="true" className="h-2 w-2 rounded-full bg-[#ff6b00]" />
                    {scanMut.isPending ? "Checking…" : "Check my site free"} <I d={P.arrow} size={17} />
                  </button>
                </div>
                {domainError && <p id="domain-error" role="alert" className="mt-2 text-sm text-[#ededed]">{domainError}</p>}
                <div className="mt-4 flex flex-col items-center justify-center gap-2.5 sm:flex-row">
                  <button type="button" onClick={() => setCallbackOpen(true)}
                    className="flex h-12 w-full items-center justify-center gap-2 rounded-[12px] border border-white/20 bg-black/50 px-7 text-base font-medium text-[#ededed] transition-colors hover:border-[#ff6b00]/60 hover:bg-[#161616] sm:w-52">
                    <I d={P.phone} size={16} /> Free callback
                  </button>
                  <ThreatBriefButton variant="hero" />
                </div>
                <ul className="mt-7 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-[var(--dim)]">
                  {["45 passive checks", "Nothing installed", "Score in ~30 seconds"].map((t) => (
                    <li key={t} className="flex items-center gap-2">
                      <span className="text-[#ff6b00]"><I d={P.check} size={15} /></span>{t}
                    </li>
                  ))}
                </ul>
              </form>
            </div>

            {/* Score / report card */}
            <div ref={reportRef} className="tc-dashboard relative mx-auto mt-16 max-w-5xl overflow-hidden bg-[#0a0a0a]/95 text-left backdrop-blur lg:mt-20">
              <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-b border-white/10 px-5 py-3 sm:px-6">
                <span className="font-mono2 flex min-w-0 items-center gap-3 whitespace-nowrap text-[10px] tracking-[1.4px] text-[var(--dim)] sm:text-[11px] sm:tracking-[1.98px]">
                  <span className="hidden gap-1.5 sm:flex" aria-hidden="true"><span className="h-2.5 w-2.5 rounded-full bg-[#333333]" /><span className="h-2.5 w-2.5 rounded-full bg-[#333333]" /><span className="h-2.5 w-2.5 rounded-full bg-[#ededed]" /></span>
                  vigila — security score
                </span>
                <span className="font-mono2 flex shrink-0 items-center gap-2 whitespace-nowrap text-[10px] tracking-[0.12em] sm:text-xs sm:tracking-[0.14em]">
                  {scanMut.isPending
                    ? <span className="text-[#a1a1a1]">● SCANNING…</span>
                    : scan?.ok
                      ? <span className={scan.problems > 0 ? "text-[#ededed]" : "text-[#a1a1a1]"}>● {scan.problems} OPEN</span>
                      : <span className="text-[var(--dim)]">● WAITING FOR DOMAIN</span>}
                </span>
              </div>

              {scanMut.isPending && (
                <ScanProgress domain={domain.trim()} startedAt={scanStartedAt || Date.now()} preview={scanPreview} />
              )}

              {!scanMut.isPending && scan && !scan.ok && (
                <div className="px-6 py-10 text-center">
                  <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-white/[0.03] text-[#ededed]"><I d={P.alert} size={24} /></span>
                  <p role="alert" className="mt-4 text-base">{scan.error}</p>
                </div>
              )}

              {!scanMut.isPending && !scan && (
                <div className="grid lg:grid-cols-[1.15fr_1fr]">
                  <div className="px-6 py-7 sm:px-8">
                    <p className="font-display text-7xl font-medium leading-none lg:text-8xl">
                      —<span className="font-mono2 ml-2 align-middle text-sm font-normal text-[var(--dim)]">/100</span>
                    </p>
                    <div className="mt-6 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]">
                      <div className="h-full w-0 rounded-full bg-[#ededed]" />
                    </div>
                    <p className="font-mono2 mt-6 text-[11px] tracking-[1.98px] text-[var(--dim)]">
                      ENTER A DOMAIN — YOUR REAL SCORE LANDS HERE
                    </p>
                  </div>
                  <dl className="grid grid-cols-3 border-t border-white/10 lg:border-l lg:border-t-0">
                    {[
                      ["45", "passive checks"],
                      ["~30s", "to your score"],
                      ["0", "installed"],
                    ].map(([value, label]) => (
                      <div key={label} className="flex min-h-32 flex-col justify-center border-l border-white/10 px-5 first:border-l-0 sm:px-7">
                        <dt className="sr-only">{label}</dt>
                        <dd className="font-display text-3xl font-medium sm:text-4xl">{value}</dd>
                        <dd className="mt-2 text-xs leading-relaxed text-[var(--dim)] sm:text-sm">{label}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {!scanMut.isPending && scan?.ok && scan.score !== null && (
                <div className="rise">
                  <div className="px-6 pb-5">
                    <p className="font-display mt-2 flex items-baseline gap-3 text-7xl font-medium leading-none">
                      <DecryptText text={String(scan.score)} />
                      <span className="font-mono2 text-sm font-normal text-[var(--dim)]">/100 · GRADE {scan.grade}</span>
                    </p>
                    <div className="mt-5 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]" role="progressbar"
                      aria-valuenow={scan.score} aria-valuemin={0} aria-valuemax={100} aria-label={`Security score ${scan.score} out of 100`}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${scan.score}%`, backgroundColor: scan.score >= 75 ? "#ff6b00" : scan.score >= 55 ? "#a1a1a1" : "#ff6b00" }} />
                    </div>
                    <p className="font-mono2 mt-4 break-all text-base font-medium">{scan.domain}</p>
                    <p className="mt-1 text-sm text-[var(--dim)]">
                      {scan.problems === 0
                        ? "No problems found in the passive checks. Strong work."
                        : `${scan.problems} ${scan.problems === 1 ? "problem" : "problems"} found in ${scan.meta.checks} checks. Full findings unlock on your free specialist call.`}
                    </p>
                    <dl className="font-mono2 mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-[var(--dim)]">
                      <div>HTTPS: <span className="text-[var(--text)]">{scan.meta.https ? "yes" : "no"}</span></div>
                      <div>Cookies: <span className="text-[var(--text)]">{scan.meta.cookies}</span></div>
                      <div>Trackers: <span className="text-[var(--text)]">{scan.meta.trackers}</span></div>
                      <div>Third parties: <span className="text-[var(--text)]">{scan.meta.thirdParties} domains</span></div>
                    </dl>
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      {scan.problems > 0 && (
                        <button type="button" onClick={() => pickPlan("Full Audit & Fix")}
                          className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                          <span className="h-2 w-2 rounded-full bg-[#ff6b00]" /> Fix these for me
                        </button>
                      )}
                      <button type="button" onClick={downloadReport}
                        className="font-mono2 flex items-center gap-2 text-xs tracking-[0.14em] text-[var(--dim)] hover:text-[var(--text)]">
                        <I d={P.download} size={15} /> DOWNLOAD SUMMARY
                      </button>
                    </div>
                  </div>

                  {/* Teaser: real counts + examples, rest locked.
                      Evidence/fixes never reach the browser. */}
                  <div className="border-t border-[rgba(255,255,255,0.1)] px-6 py-4">
                    <div className="flex flex-wrap gap-2" aria-label={`Problems by severity: ${scan.counts.critical} critical, ${scan.counts.high} high, ${scan.counts.medium} medium, ${scan.counts.low} low, ${scan.counts.ok} passing`}>
                      {([["critical", scan.counts.critical], ["high", scan.counts.high], ["medium", scan.counts.medium], ["low", scan.counts.low], ["ok", scan.counts.ok]] as const).map(([sev, n]) => (
                        <span key={sev} className={`font-mono2 rounded-[6px] border px-2.5 py-1 text-[11px] uppercase ${sevStyle[sev]}`}>
                          {sev === "ok" ? "passing" : sev} · {n}
                        </span>
                      ))}
                    </div>
                    {scan.categoryCounts.some((c) => c.problems > 0) && (
                      <ul className="mt-4 grid gap-x-6 gap-y-1.5 text-sm text-[var(--dim)] sm:grid-cols-2" aria-label="Problems by area">
                        {scan.categoryCounts.filter((c) => c.problems > 0).map((c) => (
                          <li key={c.category} className="flex items-baseline justify-between gap-3 border-b border-white/[0.06] pb-1.5">
                            <span>{c.category}</span>
                            <span className="font-mono2 shrink-0 text-xs text-[#ededed]">{c.problems} {c.problems === 1 ? "problem" : "problems"}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  {scan.findings.length > 0 && (
                    <ul className="max-h-[420px] divide-y divide-[rgba(255,255,255,0.08)] overflow-y-auto border-t border-[rgba(255,255,255,0.1)]" aria-label="Example and locked findings">
                      {scan.findings.map((f) => (
                        <li key={f.id} className="flex items-center gap-3 px-6 py-3.5">
                          <span className={`font-mono2 shrink-0 text-xs ${f.severity === "critical" || f.severity === "high" ? "text-[#ff6b00]" : "text-[#a1a1a1]"}`}>
                            {f.severity === "critical" || f.severity === "high" ? "[FAIL]" : "[WARN]"}
                          </span>
                          {f.locked ? (
                            <>
                              <span className="min-w-0 flex-1" aria-label={`Locked ${f.severity} finding in ${f.category}`}>
                                <span aria-hidden="true" className="block h-3.5 w-3/4 max-w-xs rounded bg-white/15 blur-[3px]" />
                                <span className="font-mono2 mt-1.5 block text-[10px] uppercase tracking-[0.14em] text-[#666666]">{f.category} · locked</span>
                              </span>
                              <span className="shrink-0 text-[#a1a1a1]"><I d={P.lock} size={16} /></span>
                            </>
                          ) : (
                            <span className="min-w-0 flex-1">
                              <span className="block text-sm font-medium">{f.title}</span>
                              <span className="font-mono2 block text-[10px] uppercase tracking-[0.14em] text-[#666666]">{f.category} · example finding</span>
                            </span>
                          )}
                          <span className={`font-mono2 shrink-0 rounded-[6px] border px-2 py-0.5 text-[11px] uppercase ${sevStyle[f.severity]}`}>
                            {f.severity}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {scan.lockedProblems > 0 && (
                    <div className="border-t border-[rgba(255,255,255,0.1)] px-6 py-5">
                      <p className="flex items-start gap-2.5 text-sm leading-relaxed">
                        <span className="mt-0.5 shrink-0 text-[#ff6b00]"><I d={P.lock} size={16} /></span>
                        <span>
                          <span className="font-medium">{scan.lockedProblems} {scan.lockedProblems === 1 ? "finding is" : "findings are"} locked.</span>{" "}
                          <span className="text-[var(--dim)]">A specialist explains each one on a free call — or we fix them all, with before/after proof.</span>
                        </span>
                      </p>
                      <div className="mt-4 flex flex-col gap-2.5 sm:flex-row">
                        <button type="button" onClick={() => setCallbackOpen(true)}
                          className="flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 text-sm font-medium text-black">
                          <I d={P.phone} size={16} /> Unlock — free call
                        </button>
                        <button type="button" onClick={() => pickPlan("Full Audit & Fix")}
                          className="flex flex-1 items-center justify-center gap-2 rounded-[6px] border border-[rgba(255,255,255,0.28)] px-5 py-3 text-sm font-medium hover:border-[#ff6b00]/60">
                          Activate fixes
                        </button>
                      </div>
                    </div>
                  )}
                  <p className="font-mono2 border-t border-[rgba(255,255,255,0.1)] px-6 py-3.5 text-[11px] tracking-[1.98px] text-[var(--dim)]">
                    PASSIVE CHECK · NOT A PENETRATION TEST · NOT LEGAL ADVICE
                    {scan.meta.cached ? " · RESULT FROM THE LAST 60 SECONDS" : ""}
                  </p>
                </div>
              )}
            </div>
          </div>
        </section>
        )}
        {/* ===== Landing: sells the scan only =====
            Problem → Process → Attacks → Fines → FAQ → Directory.
            Docs / Agent / Services / Pricing / Blog / About / Contact
            are separate pages (#/docs, #/agent, …). */}
        {page === "landing" && (<>
        <AttackSurfaceSection />
        <AudienceSection onCallback={() => setCallbackOpen(true)} />
        <section id="fixes" className="bg-[#000000]">
          <div className="shell section-pad">
            <HowItWorks onRequest={() => pickPlan("Full Audit & Fix")} />
          </div>
        </section>
        <WorkflowStrip />
<section id="stay-fixed" className="border-b border-[rgba(255,255,255,0.1)] bg-[#0a0a0a]">
          <div className="shell section-pad">
            <h3 className="font-display text-2xl leading-[1.1] md:text-3xl">Fixed <span className="u-accent">once</span>.</h3>
            <div className="mt-10"><StayFixedDemo /></div>
          </div>
        </section>
        <MalwareSection onCallback={() => setCallbackOpen(true)} />
        <CircuitScannerSection />
        <GdprSection onCallback={() => setCallbackOpen(true)} />
<section id="fines" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad">
            <h3 className="font-display text-2xl leading-[1.1] md:text-3xl">Fines grow in 2027.</h3>
            <div className="mt-8 grid gap-4 lg:grid-cols-3">
              {TIMELINE.map((t) => (
                <article key={t.law} className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-5">
                  <p className="font-mono2 text-xs uppercase tracking-wider text-[#a1a1a1]">{t.date} · {t.law}</p>
                  <p className="font-display mt-2 text-xl font-medium">{t.fine}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--dim)]">{t.text}</p>
                  <p className="mt-3 text-xs text-[var(--dim)]">Source: <a className="text-[#a1a1a1] underline" href={t.source} target="_blank" rel="noreferrer">{t.sourceLabel}</a></p>
                </article>
              ))}
            </div>
            <p className="mt-4 text-xs text-[var(--dim)]">Statutory ceilings, not predictions. General information, not legal advice.</p>
          </div>
        </section>
<section id="risk" aria-label="Where the risk sits" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad">
            <RiskBreakdown /><RiskForecast />
          </div>
        </section>
<section id="endings" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad">
            <h3 className="font-display text-2xl leading-[1.1] md:text-3xl">Two <span className="u-red">endings</span>.</h3>
            <div className="mt-10"><EndingTimeline /></div>
          </div>
        </section>
        <FaqSection />
        <section aria-label="Directory of VIGILA pages" className="border-t border-white/[0.08] bg-[#000000]">
          <div className="shell section-pad">
            <p className="tc-eyebrow">Directory</p>
            <h2 className="font-display mt-4 text-4xl leading-[1.1] lg:text-5xl">Every sector, its own page.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">The landing sells the scan. Documentation and detail live in their own pages — pick a sector.</p>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PAGES.filter((pg) => pg.id !== "directory").map((pg) => (
                <li key={pg.id}>
                  <a href={`#/${pg.id}`} className="tc-card group flex h-full flex-col p-6">
                    <span className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">VIGILA / {pg.label.toUpperCase()}</span>
                    <span className="font-display mt-3 text-2xl font-medium">{pg.label}</span>
                    <span className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{pg.desc}</span>
                    <span className="mt-5 flex items-center gap-2 text-sm font-medium text-[#ededed]">Open page <I d={P.arrow} size={15} /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <VulnBanner onCallback={() => setCallbackOpen(true)} />
        </>)}

        {page === "docs" && (<>
          <PageHead label="Docs" title="Documentation." desc="Quickstart, agent install, the 45 checks, severity and the GDPR checklist. Documentation lives here — never on the landing." />
          <DocsEditorial />
        </>)}

        {page === "agent" && (<>
          <PageHead label="Agent" title="VIGILA Agent." desc="Installed on your authorized domain after verification: GDPR analysis, vulnerability hunt, every flaw intercepted into one fix queue. Not a public download." />
        <AgentSection scan={scan} />
        <MonthlyProtection onCallback={() => setCallbackOpen(true)} />
<section aria-label="Continuous monitoring" className="border-b border-[rgba(255,255,255,0.1)] bg-[#0a0a0a]">
          <div className="shell section-pad grid items-center gap-10 md:grid-cols-[1fr_auto]">
            <div>
              <h3 className="font-display text-2xl leading-[1.1] md:text-3xl">Monitoring.</h3>
              <p className="mt-3 max-w-xl text-[var(--dim)]">New plugin, pixel or expired certificate: you hear it first.</p>
            </div>
            <Radar />
          </div>
        </section>
        </>)}

        {page === "services" && (<>
          <PageHead label="Services" title="Services." desc="Every surface covered: site, cookies, trackers, forms, DNS and the stack behind them — fixed by senior specialists, with proof." />
        <SurfacesSection onCallback={() => setCallbackOpen(true)} />
        <CoverageSection onCallback={() => setCallbackOpen(true)} />
        <TechStrip />
<section id="findings" className="border-b border-[rgba(255,255,255,0.1)] bg-[#0a0a0a]">
          <div className="shell section-pad">
            <h3 className="font-display text-2xl leading-[1.1] md:text-3xl">Example <span className="u-accent">findings</span>.</h3>
            <div className="mt-8"><FindingsTable /></div>
          </div>
        </section>
<section id="crypto" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad">
            <h3 className="font-display text-2xl leading-[1.1] md:text-3xl"><DecryptText text="Exposed or encrypted?" /></h3>
            <div className="mt-8 grid items-start gap-8 lg:grid-cols-2">
              <BeforeAfter /><CipherLab />
            </div>
          </div>
        </section>
        <EnterpriseColumns />
        </>)}

        {page === "pricing" && (<>
          <PageHead label="Pricing" title="Pricing." desc="Free scan first. Scope confirmed on the call. Prices excl. VAT — no checkout, no fake discounts." />
        <section id="pricing" className="tc-diagonal bg-[#0a0a0a] pb-14">
          <div className="shell section-pad">
            <div className="mx-auto max-w-2xl text-center">
              <p className="tc-eyebrow">Find your perfect fit</p>
              <h2 className="font-display mt-6 text-4xl leading-[1.1] lg:text-5xl"><DecryptText text="Senior cover." /> Clear prices.</h2>
              <p className="mt-5 text-lg leading-relaxed text-[var(--dim)]">Free scan first. Scope confirmed on the call. Prices excl. VAT — no checkout, no fake discounts.</p>
            </div>

            {/* Full Audit & Fix — one-time flagship */}
            <article className="tc-card mt-14 p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
                <div>
                  <p className="font-mono2 text-[11px] tracking-[1.98px] text-[#a1a1a1]">ONE-TIME</p>
                  <h3 className="font-display mt-3 text-3xl font-medium">Full Audit &amp; Fix</h3>
                  <ul className="mt-5 grid gap-2.5 text-sm sm:grid-cols-2">
                    {["Full-site deep audit", "Fixes done for you", "Before/after proof"].map((f) => (
                      <li key={f} className="flex gap-2.5"><span className="mt-0.5 shrink-0 text-[#a1a1a1]"><I d={P.check} size={16} /></span>{f}</li>
                    ))}
                  </ul>
                </div>
                <div className="flex flex-col justify-center border-t border-[rgba(255,255,255,0.12)] pt-6 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0">
                  <p className="font-mono2 text-[11px] tracking-[1.98px] text-[var(--dim)]">FROM</p>
                  <p className="mt-1"><span className="font-display text-5xl font-medium text-[#ff6b00]">€2,490</span><span className="text-[var(--dim)]"> one-time, excl. VAT</span></p>
                  <button type="button" onClick={() => setCallbackOpen(true)}
                    className="tc-btn-primary mt-6 flex w-full items-center justify-center gap-2 px-5 py-3.5">
                    <I d={P.phone} size={17} /> Book a callback
                  </button>
                </div>
              </div>
            </article>

            {/* Monthly cover */}
            <div className="mt-8 grid items-stretch gap-6 lg:grid-cols-3">
              {PLANS.map((plan) => (
                <article key={plan.name} className={`tc-card relative flex flex-col p-8 ${plan.hot ? "!border-[#ff6b00]/50 !bg-[#161616]/80 lg:-my-4 lg:py-12" : ""}`}>
                  {plan.hot && <span className="font-mono2 absolute -top-3 left-5 rounded-full border border-[#ff6b00]/70 bg-black px-3 py-0.5 text-xs font-medium tracking-[0.14em] text-[#ff6b00]">MOST CHOSEN</span>}
                  <h3 className="font-display text-xl font-medium">{plan.name}</h3>
                  <p className="mt-1 text-sm text-[var(--dim)]">{plan.desc}</p>
                  <p className="mt-5"><span className="font-display text-4xl font-medium">{eur(plan.price)}</span><span className="text-[var(--dim)]"> /month, excl. VAT</span></p>
                  <ul className="mt-5 flex-1 space-y-2.5 text-sm">
                    {plan.features.slice(0, 3).map((f) => (
                      <li key={f} className="flex gap-2.5"><span className="mt-0.5 shrink-0 text-[#a1a1a1]"><I d={P.check} size={16} /></span>{f}</li>
                    ))}
                  </ul>
                  <button type="button" onClick={() => { setForm((f) => ({ ...f, plan: plan.name })); setCallbackOpen(true); }}
                    className={`mt-10 w-full px-5 py-3.5 ${plan.hot ? "tc-btn-primary" : "tc-btn-outline"}`}>
                    {plan.cta}
                  </button>
                </article>
              ))}
            </div>
          </div>
        </section>
        <StackStrip />
        {/* SENIOR TEAM */}
        </>)}

        {page === "blog" && (<>
          <PageHead label="Blog" title="Threat news." desc="Hacker, crypto and cybersecurity news from real sources, with the fix that matters for your site." />
        <BlogSection />
        </>)}

        {page === "about" && (<>
          <PageHead label="About" title="Senior team." desc="Specialists, not just a scanner. Trust documented, outcomes proven — no invented clients or testimonials." />
        <section id="team" className="border-t border-white/[0.08] bg-[#0a0a0a]">
          <div className="shell section-pad">
            <p className="tc-eyebrow">Preview what's inside</p>
            <h2 className="font-display mt-4 max-w-3xl text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">
              <DecryptText text="Specialists," /> not just a scanner.
            </h2>
            <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">They fix and document — the diligence regulators reward.</p>

            <div className="mt-12 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_400px] xl:gap-14">
              <Reveal>
                <figure className="product-stage tc-dashboard p-3 sm:p-5 lg:p-7">
                  <img {...seniorTeamImage} loading="lazy" decoding="async"
                    sizes="(min-width: 1024px) 680px, calc(100vw - 64px)"
                    alt="Illustration of a senior cybersecurity team in an operations center, analysts at curved desks facing a large screen with a glowing shield"
                    className="aspect-[16/10] w-full rounded-[6px] object-cover shadow-[0_24px_70px_rgba(0,0,0,0.38)]" />
                </figure>
              </Reveal>

              <div>
                <div className="divide-y divide-white/10 border-y border-white/10">
                  {TEAM_ROLES.slice(0, 3).map((r, i) => (
                    <Reveal key={r.role} delay={i * 80}>
                      <article className="py-6 first:pt-1">
                        <div className="flex items-center gap-3">
                          <span className="text-[#ff6b00]"><I d={r.icon} size={20} /></span>
                          <h3 className="font-display text-lg font-medium leading-tight">{r.role}</h3>
                        </div>
                        <p className="mt-2.5 leading-relaxed text-[var(--dim)]">{r.text}</p>
                        <p className="font-mono2 mt-3 text-[11px] uppercase tracking-[0.12em] text-[#ff6b00]">{r.tag}</p>
                      </article>
                    </Reveal>
                  ))}
                </div>
                <div className="mt-7 flex flex-col gap-2.5 sm:flex-row lg:flex-col xl:flex-row">
                  <button type="button" onClick={() => pickPlan("Full Audit & Fix")}
                    className="flex flex-1 items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
                    Put them on my site <I d={P.arrow} size={16} />
                  </button>
                  <button type="button" onClick={() => setCallbackOpen(true)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-[6px] border border-white/20 px-6 py-3.5 font-medium text-[#ededed] hover:border-[#ff6b00]/60">
                    <I d={P.phone} size={16} /> Free callback
                  </button>
                </div>
              </div>
            </div>

            <Reveal className="mt-10">
              <div className="grid border border-white/10 lg:grid-cols-[1fr_auto] lg:items-center">
                <div className="flex items-center gap-5 px-6 py-6 sm:px-8">
                  <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#ededed] text-black"><I d={P.scale} size={24} /></span>
                  <div>
                    <h3 className="font-display text-2xl font-medium">Documented diligence.</h3>
                    <p className="mt-1 text-sm leading-relaxed text-[var(--dim)]">Audited, fixed, documented sites rarely pay.</p>
                  </div>
                </div>
                <p className="font-mono2 border-t border-white/10 px-6 py-5 text-[11px] uppercase tracking-[0.14em] text-[#666666] lg:border-l lg:border-t-0 lg:px-8">
                  Audit · Fix · Proof · Monitor
                </p>
              </div>
            </Reveal>
          </div>
        </section>
        {/* SECURITY & TRUST — two columns, honest readiness */}
        <section id="trust" className="bg-[#000000]">
          <div className="shell section-pad">
            <TrustSection onCallback={() => setCallbackOpen(true)} />
          </div>
        </section>
        <OutcomesSection onCallback={() => setCallbackOpen(true)} />
<section id="numbers" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad"><ByNumbers /></div>
        </section>
<section id="benchmark" className="border-b border-[rgba(255,255,255,0.1)]">
          <div className="shell section-pad"><Benchmark /></div>
        </section>
        </>)}

        {page === "contact" && (<>
          <PageHead label="Contact" title="Contact." desc="Request fixes or a free callback from a specialist. A human replies." />
        <section aria-label="Contact" className="border-t border-white/[0.08] bg-[#000000]">
          <div className="shell section-pad">
            <ContactHero onCallback={() => setCallbackOpen(true)} />
          </div>
        </section>
        {/* LEAD FORM */}
<section id="contact" className="bg-[#000000]">
          <div className="shell section-pad grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-20">
            <div>
              <h2 className="font-display text-[38px] leading-[1.05] md:text-[52px] lg:text-[60px]">Request fixes.</h2>
              <p className="mt-3 text-[var(--dim)]">We reply with the analysis and next steps.</p>
              <ul className="mt-6 space-y-3 text-sm text-[var(--dim)]">
                <li className="flex gap-3"><span className="text-[#a1a1a1]"><I d={P.check} size={17} /></span>Full-site analysis, beyond the homepage</li>
                <li className="flex gap-3"><span className="text-[#a1a1a1]"><I d={P.check} size={17} /></span>Fixes done for you, with proof</li>
                <li className="flex gap-3"><span className="text-[#a1a1a1]"><I d={P.check} size={17} /></span>GDPR + 2027 deadlines covered</li>
              </ul>
              <div className="mt-8 rounded-[6px] border border-white/15 bg-white/[0.03] p-5">
                <p className="flex items-center gap-2 font-display text-lg font-medium">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-transparent text-[#ededed]"><I d={P.headset} size={18} /></span>
                  Prefer a call?
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">Free, at our expense.</p>
                <button type="button" onClick={() => setCallbackOpen(true)}
                  className="mt-4 flex items-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 font-display text-sm font-medium text-black">
                  <I d={P.phone} size={16} /> Free callback
                </button>
              </div>
            </div>
            {leadDone ? (
              <div className="rise flex flex-col items-center justify-center rounded-[6px] border border-white/15 bg-white/[0.03] p-10 text-center" role="status">
                <span className="flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-transparent text-[#ededed]"><I d={P.check} size={28} /></span>
                <h3 className="font-display mt-5 text-2xl font-medium">Request received</h3>
                <p className="mt-2 max-w-sm text-[var(--dim)]">We will reply with the full analysis{form.website ? ` for ${form.website}` : ""} — next steps: {form.plan}.</p>
              </div>
            ) : (
              <form onSubmit={submitForm} className="rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-6" noValidate>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="lead-name" className={labelCls}>Full name *</label>
                    <input id="lead-name" {...FIELDS.submitLead.name} className={inputCls} value={form.name}
                      onChange={(e) => setForm({ ...form, name: e.target.value })} autoComplete="name" placeholder="Jane Smith" />
                  </div>
                  <div>
                    <label htmlFor="lead-email" className={labelCls}>Work email *</label>
                    <input id="lead-email" {...FIELDS.submitLead.email} type="email" className={inputCls} value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })} autoComplete="email" placeholder="jane@yourcompany.com" />
                  </div>
                  <div>
                    <label htmlFor="lead-phone" className={labelCls}>Phone (optional)</label>
                    <input id="lead-phone" {...FIELDS.submitLead.phone} type="tel" className={inputCls} value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })} autoComplete="tel" placeholder="+44 7000 000000" />
                  </div>
                  <div>
                    <label htmlFor="lead-website" className={labelCls}>Website</label>
                    <input id="lead-website" {...FIELDS.submitLead.website} className={`${inputCls} font-mono2`} value={form.website}
                      onChange={(e) => setForm({ ...form, website: e.target.value })} placeholder="yourcompany.com" autoCapitalize="none" />
                  </div>
                  <div>
                    <label htmlFor="lead-plan" className={labelCls}>Service</label>
                    <select id="lead-plan" className={inputCls} value={form.plan} onChange={(e) => setForm({ ...form, plan: e.target.value })}>
                      <option value="Full Audit & Fix">Full Audit &amp; Fix — from €2,490 (one-time)</option>
                      {PLANS.map((p) => <option key={p.name} value={p.name}>{p.name} — {eur(p.price)}/month</option>)}
                      <option value="Unlock full findings">Unlock full findings — specialist call</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="lead-message" className={labelCls}>Message (optional)</label>
                    <input id="lead-message" {...FIELDS.submitLead.message} className={inputCls} value={form.message}
                      onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Built with AI? What worries you?" />
                  </div>
                </div>
                <label className="mt-5 flex cursor-pointer items-start gap-3 text-sm text-[var(--dim)]">
                  <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#ededed]" checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
                  <span>I consent to being contacted about this request and I have read the{" "}
                    <button type="button" className="text-[#a1a1a1] underline" onClick={() => setLegal("privacy")}>Privacy Policy</button>. *</span>
                </label>
                <label className="mt-3 flex cursor-pointer items-start gap-3 text-sm text-[var(--dim)]">
                  <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#ededed]" checked={form.marketing}
                    onChange={(e) => setForm({ ...form, marketing: e.target.checked })} />
                  <span>Also send security tips by email (optional).</span>
                </label>
                {leadError && <p role="alert" className="mt-4 text-sm text-[#ededed]">{leadError}</p>}
                <button type="submit" disabled={leadMut.isPending}
                  className="mt-6 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-display text-base font-medium text-black disabled:opacity-60">
                  {leadMut.isPending ? "Sending…" : "Request analysis"} <I d={P.arrow} size={17} />
                </button>
                <p className="mt-3 text-center text-xs text-[var(--dim)]">Used only to answer this request. Never sold.</p>
              </form>
            )}
          </div>
        </section>
        </>)}

        {page === "directory" && (<>
          <PageHead label="Directory" title="Directory." desc="Every VIGILA sector, on its own page." />
        <section aria-label="Directory of VIGILA pages" className="border-t border-white/[0.08] bg-[#000000]">
          <div className="shell section-pad">
            <p className="tc-eyebrow">Directory</p>
            <h2 className="font-display mt-4 text-4xl leading-[1.1] lg:text-5xl">Every sector, its own page.</h2>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--dim)]">The landing sells the scan. Documentation and detail live in their own pages — pick a sector.</p>
            <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {PAGES.filter((pg) => pg.id !== "directory").map((pg) => (
                <li key={pg.id}>
                  <a href={`#/${pg.id}`} className="tc-card group flex h-full flex-col p-6">
                    <span className="font-mono2 text-[11px] tracking-[1.98px] text-[#ff6b00]">VIGILA / {pg.label.toUpperCase()}</span>
                    <span className="font-display mt-3 text-2xl font-medium">{pg.label}</span>
                    <span className="mt-2 flex-1 text-sm leading-relaxed text-[var(--dim)]">{pg.desc}</span>
                    <span className="mt-5 flex items-center gap-2 text-sm font-medium text-[#ededed]">Open page <I d={P.arrow} size={15} /></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
        </>)}
      </main>

      {/* FOOTER */}
      <footer className="relative overflow-hidden border-t border-[var(--border)] pb-safe">
        {/* Liquid ASCII as the footer's base background layer (bottom
            fillHeight), faded toward the top. Canvas recreation of the
            React Bits Pro component (registry is license-key gated) with
            Sergut's exact configuration; cursor/touch pushes the surface,
            pointer-events none so legal links stay clickable. */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(180deg,transparent_46%,rgba(0,0,0,0.7)_62%,black_76%)]">
          <LiquidAscii
            cellSize={8}
            fillHeight={0.25}
            cursorForce={110}
            curl={0.49}
            flipRatio={0.43}
          />
        </div>
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.5)_0%,transparent_42%,rgba(0,0,0,0.12)_100%)]" />
        {/* Ask-about-VIGILA strip: prompt shown before the click.
            Deep-link patterns verified 2026-12-23 (see DATA-PLAN);
            Gemini ignores URL prompts, so its link copies the prompt. */}
        <div className="shell relative z-[1] border-b border-[rgba(255,255,255,0.1)] py-10">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6">
            <p className="font-mono2 text-[11px] uppercase tracking-[1.98px] text-[#a1a1a1]">security for builders</p>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-[var(--dim)]">
                Ask about VIGILA on{" "}
                <span className="font-mono2 text-[#ededed]">&ldquo;What does VIGILA do?&rdquo;</span>
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {[
                  ["ChatGPT", "https://chatgpt.com/?q=What%20does%20VIGILA%20do%3F"],
                  ["Claude", "https://claude.ai/new?q=What%20does%20VIGILA%20do%3F"],
                  ["Perplexity", "https://www.perplexity.ai/search?q=What%20does%20VIGILA%20do%3F"],
                  ["Gemini", "https://gemini.google.com/app"],
                  ["Grok", "https://grok.com/?q=What%20does%20VIGILA%20do%3F"],
                ].map(([name, href]) => (
                  <a key={name} href={href} target="_blank" rel="noreferrer"
                    aria-label={name === "Gemini"
                      ? "Ask about VIGILA on Gemini (copies the prompt: What does VIGILA do?)"
                      : `Ask about VIGILA on ${name}: What does VIGILA do?`}
                    onClick={name === "Gemini" ? () => { void navigator.clipboard?.writeText("What does VIGILA do?").catch(() => {}); } : undefined}
                    className="flex items-center gap-1.5 rounded-full border border-[rgba(255,255,255,0.18)] px-4 py-2 text-sm text-[#ededed] transition-colors hover:border-[#ff6b00]/70 hover:text-white">
                    {name} <span aria-hidden="true" className="text-[#ff6b00]">↗</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
        {/* Contact strip: no real VIGILA socials/contacts exist yet,
            so real CTAs only — callback and support chat. */}
        <div className="shell relative z-[1] border-b border-[rgba(255,255,255,0.1)] py-10">
          <div className="flex flex-wrap items-center gap-x-10 gap-y-5">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-xl leading-[1.15] md:text-2xl">Talk to a specialist.</h3>
              <p className="mt-1.5 text-sm text-[var(--dim)]">Free callback, or chat now. A human replies.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={() => setCallbackOpen(true)}
                className="flex items-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
                <I d={P.phone} size={16} /> Free callback
              </button>
              <button type="button" onClick={() => setChatOpen(true)} aria-haspopup="dialog"
                className="flex items-center gap-2 rounded-[6px] border border-[rgba(255,255,255,0.25)] px-6 py-3.5 font-medium text-[#ededed] hover:border-[#ff6b00]/70">
                <I d={P.chat} size={16} /> Open support chat
              </button>
            </div>
          </div>
        </div>
        {/* Footer layout adapted from Sergut's Builder reference
            (layout.builder__31.json): wide brand column with the logo
            top and copyright bottom, then mono-headed link columns.
            VIGILA content and internal links only. */}
        <div className="shell relative z-[1] grid grid-cols-2 gap-x-8 gap-y-12 pb-16 pt-16 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr] lg:gap-12 lg:pb-20">
          <div className="col-span-2 flex flex-col justify-between gap-10 lg:col-span-1">
            <div>
              <p className="sr-only">VIGILA</p>
              <a href="#top" className="inline-flex items-center" aria-label="VIGILA, back to top">
                <BrandLogo variant="footer" />
              </a>
              <p className="mt-4 max-w-[300px] text-sm leading-relaxed text-[var(--dim)]">
                Cybersecurity and GDPR, in plain English. Free scan first.
              </p>
              <div className="mt-5 flex flex-wrap items-center gap-3">
                <LanguageSwitcher lang={lang} busy={langBusy} onChange={setLang} />
                <button type="button" data-no-translate=""
                  aria-label="Deutsche Anzeigen-Texte herunterladen (DSGVO-Bußgelder und Scan)"
                  onClick={() => {
                    const blob = new Blob([GERMAN_AD_PACK], { type: "text/plain;charset=utf-8" });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement("a");
                    a.href = url;
                    a.download = "vigila-anzeigen-texte-deutsch.txt";
                    a.click();
                    URL.revokeObjectURL(url);
                  }}
                  className="flex items-center gap-1.5 rounded-[12px] border border-white/20 px-3.5 py-2.5 text-[13px] font-medium text-[#ededed] transition-colors hover:border-[#ff6b00]/70 hover:bg-[#161616]">
                  <I d={P.download} size={14} /> Anzeigen-Texte DE
                </button>
              </div>
            </div>
            <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#666666]">
              <span>© {new Date().getFullYear()} VIGILA</span>
            </p>
          </div>
          <nav className="flex flex-col items-start gap-3" aria-label="Scan">
            <h3 className="font-mono2 mb-3 text-xs uppercase tracking-[1.98px] text-[#666666]">Scan</h3>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#scanner">Free scan</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#ssh-terminal">SSH terminal</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#gdpr">GDPR fines</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#fine-calculator">Fine calculator</a>
          </nav>
          <nav className="flex flex-col items-start gap-3" aria-label="Service">
            <h3 className="font-mono2 mb-3 text-xs uppercase tracking-[1.98px] text-[#666666]">Service</h3>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#fixes">How it works</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/agent">Agent</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/services">Services</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/pricing">Pricing</a>
            <button type="button" className="text-left text-[15px] text-[#ededed] hover:text-white" onClick={() => setCallbackOpen(true)}>Free callback</button>
          </nav>
          <nav className="flex flex-col items-start gap-3" aria-label="Company">
            <h3 className="font-mono2 mb-3 text-xs uppercase tracking-[1.98px] text-[#666666]">Company</h3>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/docs">Docs</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/blog">Blog</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/about">About</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/contact">Contact</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#faq">FAQ</a>
            <a className="text-[15px] text-[#ededed] hover:text-white" href="#/directory">Directory</a>
            <ThreatBriefButton />
          </nav>
          <nav className="flex flex-col items-start gap-3" aria-label="Legal documents">
            <h3 className="font-mono2 mb-3 text-xs uppercase tracking-[1.98px] text-[#666666]">Legal</h3>
            <button type="button" className="text-left text-[15px] text-[#ededed] hover:text-white" onClick={() => setLegal("privacy")}>Privacy Policy</button>
            <button type="button" className="text-left text-[15px] text-[#ededed] hover:text-white" onClick={() => setLegal("terms")}>Terms of Service</button>
            <button type="button" className="text-left text-[15px] text-[#ededed] hover:text-white" onClick={() => setLegal("cookie")}>Cookie Policy</button>
            <button type="button" className="text-left text-[15px] text-[#ededed] hover:text-white" onClick={() => setLegal("licenses")}>Licenses</button>
          </nav>
        </div>
        <p className="shell relative z-[1] pb-24 text-xs text-[var(--dim)]">
          Passive checks on public data. Not a penetration test or legal advice.
        </p>
      </footer>

      {/* Legal modal */}
      {legal && LEGAL[legal] && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label={LEGAL[legal].title}>
          <div className="rise max-h-[86vh] w-full max-w-lg overflow-y-auto rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-6 pb-safe sm:rounded-[6px]">
            <div className="flex items-start justify-between gap-4">
              <h2 className="font-display text-2xl font-medium">{LEGAL[legal].title}</h2>
              <button type="button" aria-label="Close" onClick={() => setLegal(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><I d={P.x} size={17} /></button>
            </div>
            <div className="mt-4 space-y-3 text-sm leading-relaxed text-[var(--dim)]">{LEGAL[legal].body}</div>
          </div>
        </div>
      )}

      {/* Exit intent */}
      {exitOpen && !leadDone && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4" role="dialog" aria-modal="true" aria-label="Before you go">
          <div className="rise w-full max-w-md rounded-[6px] border border-white/15 bg-[var(--surface)] p-6">
            <div className="flex items-start justify-between gap-4">
              <span className="flex h-11 w-11 items-center justify-center rounded-[6px] bg-white/[0.03] text-[#a1a1a1]"><I d={P.shield} size={22} /></span>
              <button type="button" aria-label="Close popup" onClick={() => setExitOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)]"><I d={P.x} size={17} /></button>
            </div>
            <h2 className="font-display mt-4 text-2xl font-medium">How exposed is your site?</h2>
            <p className="mt-2 text-sm text-[var(--dim)]">Scan summary by email, or a free specialist callback to unlock the full findings.</p>
            <div className="mt-5 grid grid-cols-2 gap-2" role="group" aria-label="Choose how we contact you">
              <button type="button" aria-pressed={exitMode === "email"} onClick={() => setExitMode("email")}
                className={`flex items-center justify-center gap-2 rounded-[6px] px-3 py-2.5 text-sm font-medium ${exitMode === "email" ? "bg-[#ededed] text-black" : "border border-[var(--border)] text-[var(--dim)]"}`}>
                <I d={P.file} size={16} /> Email summary
              </button>
              <button type="button" aria-pressed={exitMode === "callback"} onClick={() => setExitMode("callback")}
                className={`flex items-center justify-center gap-2 rounded-[6px] px-3 py-2.5 text-sm font-medium ${exitMode === "callback" ? "bg-[#ededed] text-black" : "border border-[var(--border)] text-[var(--dim)]"}`}>
                <I d={P.phone} size={16} /> Free callback
              </button>
            </div>
            <form className="mt-4" onSubmit={(e) => {
              e.preventDefault();
              if (exitMode === "email") {
                if (!exitEmail.includes("@")) { setLeadError("Enter a valid email address."); return; }
                leadMut.mutate({ name: "Popup request", email: exitEmail.trim(), website: scan?.domain || form.website || undefined, source: "exit-intent", consent: true, marketingConsent: false });
              } else {
                if (exitPhone.replace(/\D/g, "").length < 7) { setLeadError("Enter a valid phone number, including country code."); return; }
                leadMut.mutate({ name: "Popup callback", phone: exitPhone.trim(), website: scan?.domain || form.website || undefined, plan: "Callback — popup", message: "Free callback requested from exit popup. Specialist to resolve directly by phone.", source: "exit-intent", consent: true, marketingConsent: false });
              }
            }}>
              {exitMode === "email" ? (
                <>
                  <label htmlFor="exit-email" className={labelCls}>Your email</label>
                  <input id="exit-email" {...FIELDS.submitLead.email} type="email" className={inputCls} value={exitEmail} onChange={(e) => setExitEmail(e.target.value)} placeholder="name@yourcompany.com" autoComplete="email" />
                </>
              ) : (
                <>
                  <label htmlFor="exit-phone" className={labelCls}>Phone number we should call</label>
                  <input id="exit-phone" {...FIELDS.submitLead.phone} type="tel" className={`${inputCls} font-mono2`} value={exitPhone} onChange={(e) => setExitPhone(e.target.value)} placeholder="+44 7000 000000" autoComplete="tel" />
                </>
              )}
              {leadError && <p role="alert" className="mt-2 text-sm text-[#ededed]">{leadError}</p>}
              <button type="submit" disabled={leadMut.isPending} className="mt-4 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3 font-display font-medium text-black disabled:opacity-60">
                {exitMode === "email" ? "Send summary" : <><I d={P.phone} size={17} /> Call me back — free</>}
              </button>
              <p className="mt-2 text-center text-xs text-[var(--dim)]">
                {exitMode === "email" ? "No spam. Unsubscribe anytime." : "A specialist calls you. On us."}
              </p>
            </form>
            <a href="#scanner" onClick={() => setExitOpen(false)} className="mt-3 block text-center text-sm font-medium text-[#a1a1a1]">
              Or scan free now
            </a>
          </div>
        </div>
      )}

      {/* Cookie banner */}
      {!cookieChoice && (
        <div className="fixed inset-x-3 bottom-safe-offset-3 z-40 rounded-[6px] border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_18px_50px_rgba(0,0,0,0.5)] sm:inset-x-auto sm:left-4 sm:max-w-sm" role="region" aria-label="Cookie consent">
          <p className="text-sm"><span className="font-medium">Cookies.</span> <span className="text-[var(--dim)]">We use technical cookies only. No trackers before your consent.</span></p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" onClick={() => chooseCookies("all")} className="rounded-full bg-[#ededed] px-4 py-2 text-sm font-medium text-black">Accept all</button>
            <button type="button" onClick={() => chooseCookies("essential")} className="rounded-full border border-[var(--border)] px-4 py-2 text-sm font-medium">Essential only</button>
            <button type="button" onClick={() => setLegal("cookie")} className="rounded-full px-3 py-2 text-sm text-[var(--dim)] underline">Details</button>
          </div>
        </div>
      )}

      {/* Scan result alert — once per scan, real score/problems only */}
      {scanPopup?.ok && scanPopup.score !== null && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 sm:items-center sm:p-4"
          role="dialog" aria-modal="true" aria-label={`Scan result for ${scanPopup.domain}: score ${scanPopup.score} out of 100, ${scanPopup.problems} problems`}
          onClick={() => setScanPopup(null)}>
          <div className="rise max-h-[88vh] w-full overflow-y-auto rounded-t-[12px] border border-white/15 bg-[var(--surface)] p-6 pb-safe sm:max-w-md sm:rounded-[12px]"
            onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-4">
              <p className="font-mono2 flex items-center gap-2 text-[11px] tracking-[1.98px] text-[#ff6b00]">
                <span className="pulse-dot h-2 w-2 rounded-full bg-[#ff6b00]" /> SCAN COMPLETE
              </p>
              <button type="button" aria-label="Close scan result" autoFocus onClick={() => setScanPopup(null)}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><I d={P.x} size={17} /></button>
            </div>
            <p className="font-mono2 mt-3 break-all text-sm text-[var(--dim)]">{scanPopup.domain}</p>
            <p className="font-display mt-1 flex items-baseline gap-3 text-6xl font-medium leading-none">
              <DecryptText text={String(scanPopup.score)} />
              <span className="font-mono2 text-sm font-normal text-[var(--dim)]">/100 · GRADE {scanPopup.grade}</span>
            </p>
            <div className="mt-4 h-2 overflow-hidden rounded-full bg-[rgba(255,255,255,0.12)]" role="progressbar"
              aria-valuenow={scanPopup.score} aria-valuemin={0} aria-valuemax={100} aria-label={`Security score ${scanPopup.score} out of 100`}>
              <div className="h-full rounded-full bg-[#ff6b00]" style={{ width: `${scanPopup.score}%` }} />
            </div>
            <p className="mt-4 leading-relaxed">
              {scanPopup.problems === 0
                ? "No problems found. A specialist can confirm the deeper layers."
                : `${scanPopup.problems} ${scanPopup.problems === 1 ? "problem" : "problems"} found across ${scanPopup.meta.checks} intensive checks — ${scanPopup.counts.critical + scanPopup.counts.high} critical/high, ${scanPopup.lockedProblems} locked. Full findings on your free specialist call.`}
            </p>
            {scanPopup.problems > 0 && (
              <>
                <div className="mt-4 flex flex-wrap gap-2" aria-label={`Problems by severity: ${scanPopup.counts.critical} critical, ${scanPopup.counts.high} high, ${scanPopup.counts.medium} medium, ${scanPopup.counts.low} low`}>
                  {([["critical", scanPopup.counts.critical], ["high", scanPopup.counts.high], ["medium", scanPopup.counts.medium], ["low", scanPopup.counts.low]] as const).map(([sev, n]) => (
                    <span key={sev} className={`font-mono2 rounded-[6px] border px-2.5 py-1 text-[11px] uppercase ${sevStyle[sev]}`}>{sev} · {n}</span>
                  ))}
                </div>
                <ul className="mt-4 space-y-2.5 border-t border-white/10 pt-4 text-sm" aria-label="Example and locked findings">
                  {scanPopup.findings.slice(0, 5).map((f) => (
                    <li key={f.id} className="flex items-center gap-2.5">
                      <span className={`font-mono2 shrink-0 text-xs ${f.severity === "critical" || f.severity === "high" ? "text-[#ff6b00]" : "text-[#a1a1a1]"}`}>
                        {f.severity === "critical" || f.severity === "high" ? "[FAIL]" : "[WARN]"}
                      </span>
                      {f.locked ? (
                        <>
                          <span aria-hidden="true" className="h-3 flex-1 rounded bg-white/15 blur-[3px]" />
                          <span className="flex shrink-0 items-center gap-1.5 text-[#a1a1a1]"><I d={P.lock} size={13} /><span className="font-mono2 text-[10px] uppercase tracking-[0.14em]">{f.category}</span></span>
                        </>
                      ) : (
                        <span className="flex-1">{f.title} <span className="font-mono2 text-[10px] uppercase tracking-[0.14em] text-[#666666]">· example</span></span>
                      )}
                    </li>
                  ))}
                  {scanPopup.findings.length > 5 && (
                    <li className="font-mono2 text-[11px] tracking-[1.4px] text-[#666666]">+ {scanPopup.findings.length - 5} MORE — LOCKED UNTIL YOUR CALL</li>
                  )}
                </ul>
              </>
            )}
            <button type="button"
              onClick={() => { setScanPopup(null); setCallbackOpen(true); }}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-6 py-3.5 font-medium text-black">
              <I d={P.lock} size={17} /> Unlock — free call
            </button>
            <p className="mt-2.5 text-center text-xs text-[var(--dim)]">
              Free callback. No obligation.
            </p>
            <button type="button"
              onClick={() => {
                setScanPopup(null);
                setTimeout(() => reportRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);
              }}
              className="mt-3 w-full rounded-[6px] border border-white/20 px-6 py-3 text-sm text-[#ededed] hover:border-[#ff6b00]/60">
              View summary
            </button>
          </div>
        </div>
      )}

      {callbackOpen && (
        <CallbackModal website={scan?.domain || form.website || undefined} onClose={() => setCallbackOpen(false)} />
      )}

      <SupportChat
        open={chatOpen}
        onOpenChange={setChatOpen}
        onLead={(email) => leadMut.mutate({ name: "Chat request", email, website: scan?.domain || undefined, source: "chat", consent: true, marketingConsent: false })}
        onCallback={() => setCallbackOpen(true)}
      />
    </div>
  );
}

/* ---------- Callback modal: we call you, at our expense ---------- */
const SPECIALIST_TOPICS = [
  "Full site audit & fixes",
  "GDPR fines & consent",
  "AI-built site problems",
  "2027 AI Act / Cyber Resilience Act",
  "Suspected breach or incident",
  "Pricing & plans",
];

function CallbackModal({ website, onClose }: { website?: string; onClose: () => void }) {
  const [cb, setCb] = useState({ name: "", phone: "", email: "", topic: SPECIALIST_TOPICS[0] ?? "", when: "As soon as possible", consent: false });
  const [cbError, setCbError] = useState("");
  const [cbDone, setCbDone] = useState(false);
  const cbMut = useMutation({
    mutationFn: (args: Parameters<typeof api.submitLead>[0]) => api.submitLead(args),
    onSuccess: () => { setCbDone(true); setCbError(""); },
    onError: () => setCbError("Sending failed. Check your details and try again."),
  });
  const inputCls = "w-full rounded-[6px] border border-[var(--border)] bg-[#0a0a0a] px-4 py-3 text-base text-[var(--text)] placeholder:text-[#666666] outline-none focus:border-[#ff6b00]/60";
  const labelCls = "mb-1.5 block text-sm font-medium text-[var(--dim)]";

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (!cb.name.trim()) { setCbError("Enter your name so the specialist knows who to ask for."); return; }
    if (cb.phone.replace(/\D/g, "").length < 7) { setCbError("Enter a valid phone number, including country code."); return; }
    if (!cb.consent) { setCbError("We need your consent to call you about this request."); return; }
    setCbError("");
    cbMut.mutate({
      name: cb.name.trim(),
      email: cb.email.includes("@") ? cb.email.trim() : undefined,
      phone: cb.phone.trim(),
      website: website || undefined,
      plan: `Callback — ${cb.topic}`.slice(0, 60),
      message: `Free callback requested. Topic: ${cb.topic}. Preferred time: ${cb.when}.${cb.email.includes("@") ? "" : " No email provided."}`,
      source: "form",
      consent: true,
      marketingConsent: false,
    });
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center bg-black/75 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Free callback from a specialist">
      <div className="rise max-h-[92vh] w-full max-w-md overflow-y-auto rounded-[6px] border border-white/15 bg-[var(--surface)] p-6 pb-safe sm:rounded-[6px]">
        <div className="flex items-start justify-between gap-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-[6px] bg-[#ededed] text-black"><I d={P.headset} size={24} /></span>
          <button type="button" aria-label="Close callback form" onClick={onClose}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><I d={P.x} size={17} /></button>
        </div>
        {cbDone ? (
          <div className="py-6 text-center" role="status">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-transparent text-[#ededed]"><I d={P.phone} size={26} /></span>
            <h2 className="font-display mt-5 text-2xl font-medium">Callback booked</h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              A specialist will call <span className="font-mono2 text-[var(--text)]">{cb.phone}</span> — {cb.when.toLowerCase()} — about: {cb.topic}. On us.
            </p>
            <button type="button" onClick={onClose} className="mt-6 w-full rounded-[6px] bg-[#ededed] px-5 py-3 font-display font-medium text-black">Done</button>
          </div>
        ) : (
          <>
            <h2 className="font-display mt-4 text-2xl font-medium">Free <span className="text-[#a1a1a1]">callback.</span></h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--dim)]">
              Leave your number. A specialist calls you — at our expense.
            </p>
            <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
              <div>
                <label htmlFor="cb-name" className={labelCls}>Full name *</label>
                <input id="cb-name" {...FIELDS.submitLead.name} className={inputCls} value={cb.name}
                  onChange={(e) => setCb({ ...cb, name: e.target.value })} autoComplete="name" placeholder="Jane Smith" />
              </div>
              <div>
                <label htmlFor="cb-phone" className={labelCls}>Phone *</label>
                <input id="cb-phone" {...FIELDS.submitLead.phone} type="tel" className={`${inputCls} font-mono2`} value={cb.phone}
                  onChange={(e) => setCb({ ...cb, phone: e.target.value })} autoComplete="tel" placeholder="+44 7000 000000" />
              </div>
              <div>
                <label htmlFor="cb-topic" className={labelCls}>Topic</label>
                <select id="cb-topic" className={inputCls} value={cb.topic} onChange={(e) => setCb({ ...cb, topic: e.target.value })}>
                  {SPECIALIST_TOPICS.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="cb-when" className={labelCls}>When</label>
                <select id="cb-when" className={inputCls} value={cb.when} onChange={(e) => setCb({ ...cb, when: e.target.value })}>
                  <option>As soon as possible</option>
                  <option>Today, within a few hours</option>
                  <option>Tomorrow morning</option>
                  <option>Tomorrow afternoon</option>
                </select>
              </div>
              <div>
                <label htmlFor="cb-email" className={labelCls}>Email (optional)</label>
                <input id="cb-email" {...FIELDS.submitLead.email} type="email" className={inputCls} value={cb.email}
                  onChange={(e) => setCb({ ...cb, email: e.target.value })} autoComplete="email" placeholder="jane@yourcompany.com" />
              </div>
              <label className="flex cursor-pointer items-start gap-3 text-sm text-[var(--dim)]">
                <input type="checkbox" className="mt-1 h-4 w-4 shrink-0 accent-[#ededed]" checked={cb.consent}
                  onChange={(e) => setCb({ ...cb, consent: e.target.checked })} />
                <span>I consent to being called about this request. *</span>
              </label>
              {cbError && <p role="alert" className="text-sm text-[#ededed]">{cbError}</p>}
              <button type="submit" disabled={cbMut.isPending}
                className="flex w-full items-center justify-center gap-2 rounded-[6px] bg-[#ededed] px-5 py-3.5 font-display font-medium text-black disabled:opacity-60">
                <I d={P.phone} size={18} /> {cbMut.isPending ? "Booking…" : "Call me back — free"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- Support chat (auto-start, icon-only launcher) ---------- */
type Msg = { from: "bot" | "user"; text: string };

const QUICK = ["How does it work?", "Install the agent", "Can you fix my site?", "What changes in 2027?", "How much does it cost?", "Talk to a specialist"];

function botReply(text: string): string {
  const t = text.toLowerCase();
  if (/(2027|deadline|ai act|cyber resilience|cra\b)/.test(t))
    return "GDPR fines apply today (up to €10M/2% security, €20M/4% consent). December 2027 adds AI Act high-risk duties (2 Dec, up to €15M/3%) and the Cyber Resilience Act (11 Dec, up to €15M/2.5%). Fix now, beat the deadlines.";
  if (/(team|senior|specialist|expert|human|who)/.test(t))
    return "A senior team: lead architect, offensive specialist, GDPR counsel, crypto/infra engineer, AI & 2027 analyst, monitoring lead. They fix and document — see the Senior team section.";
  if (/(agent|install|download|cli\b)/.test(t))
    return "The VIGILA Agent is not downloadable. It is installed for a domain you own or may audit, after authorization checks: GDPR-specialist analysis, domain vulnerability discovery and every flaw intercepted into a fix queue. Enroll in the Agent section on this page.";
  if (/(fix|repair|remove|done.for.you|service|audit)/.test(t))
    return "Yes — that is the service. Full-site audit, fixes done for you, before/after proof. Full Audit & Fix from €2,490; scope confirmed on a callback after the free scan.";
  if (/(ai|chatgpt|builder|generated|lovable|v0|bolt)/.test(t))
    return "AI-built sites usually ship trackers before consent, missing headers, API keys in the frontend, no legal pages. Run the free scan at the top.";
  if (/(price|cost|plan|subscription|much)/.test(t))
    return "Scan free. Full Audit & Fix from €2,490 one-time; Shield €490/month (1 site); Guard €990/month (3 sites, fixes included); Sentinel €1,990/month (10 sites). Excl. VAT, scope confirmed on a callback.";
  if (/(fine|gdpr|regulator|penalt)/.test(t))
    return "Up to €10M/2% for weak security, €20M/4% for consent and data rights — ceilings, not predictions. Start with the free scan.";
  if (/(scan|check|work|flaw|exploit|vulnerab)/.test(t))
    return "Enter your domain at the top: 45 passive checks — headers, cookies, trackers, forms, legal pages, secrets, DNS. Nothing installed, no intrusion.";
  if (/(callback|call me|phone|operator|specialist|human|talk)/.test(t))
    return "Tap Free callback at the top of this chat. A specialist calls you, at our expense.";
  if (/(report|contact|email)/.test(t))
    return "Leave your email here, or use the form below. We reply with the analysis.";
  if (/(privacy|data|cookie)/.test(t))
    return "Only the data you leave, to contact you. Details in the Privacy Policy below.";
  if (/(hello|hi\b|hey|good morning)/.test(t))
    return "Hi! Scan, fixes, prices, 2027 fines — or enter your domain at the top.";
  return "Scan, fixes, prices, GDPR, 2027 — ask away, or leave your email here.";
}

function SupportChat({ open, onOpenChange, onLead, onCallback }: { open: boolean; onOpenChange: (open: boolean) => void; onLead: (email: string) => void; onCallback: () => void }) {
  const [msgs, setMsgs] = useState<Msg[]>([
    { from: "bot", text: "Hi — VIGILA support. Scan free first, then senior specialists fix. Ask me anything, or tap Free callback." },
  ]);
  const [input, setInput] = useState("");
  const [leadSent, setLeadSent] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);

  // Immediate auto-start on entry, per marketing style.
  useEffect(() => {
    const t = setTimeout(() => { if (window.innerWidth >= 768) onOpenChange(true); }, 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [msgs, open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onOpenChange(false); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const send = (raw: string) => {
    const text = raw.trim();
    if (!text) return;
    setInput("");
    const emailMatch = /[^\s@]+@[^\s@]+\.[^\s@]+/.exec(text);
    setMsgs((m) => [...m, { from: "user", text }]);
    setTimeout(() => {
      if (emailMatch && !leadSent) {
        onLead(emailMatch[0]);
        setLeadSent(true);
        setMsgs((m) => [...m, { from: "bot", text: `Registered for ${emailMatch[0]}. We will reply with the analysis and priority fixes.` }]);
      } else {
        setMsgs((m) => [...m, { from: "bot", text: botReply(text) }]);
      }
    }, 450);
  };

  return (
    <>
      {open && (
        <div className="rise fixed inset-x-0 bottom-0 z-50 flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-t-[12px] border border-[var(--border)] bg-[var(--surface)] pb-safe shadow-[0_24px_60px_rgba(0,0,0,0.55)] sm:inset-x-auto sm:bottom-safe-offset-24 sm:right-5 sm:max-h-[70vh] sm:w-[360px] sm:rounded-2xl sm:pb-0"
          role="dialog" aria-label="VIGILA support chat">
          <div className="flex items-center gap-2 border-b border-[var(--border)] px-3 py-3">
            <img {...logoImage} alt="" aria-hidden="true" loading="lazy" decoding="async" sizes="36px" className="logo-img h-8 w-auto shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-display whitespace-nowrap text-[13px] font-medium leading-tight">VIGILA support</p>
              <p className="flex items-center gap-1.5 whitespace-nowrap text-[11px] text-[var(--dim)]"><span className="h-2 w-2 rounded-full bg-[#ededed]" /> Instant answers</p>
            </div>
            <button type="button" onClick={onCallback}
              className="flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#ededed] px-2.5 py-2 text-[11px] font-medium text-black">
              <I d={P.phone} size={14} /> Free callback
            </button>
            <button type="button" aria-label="Close chat" onClick={() => onOpenChange(false)}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border)]"><I d={P.x} size={16} /></button>
          </div>
          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
            {msgs.map((m, i) => (
              <div key={i} {...(m.from === "user" ? { "data-no-translate": "" } : {})} className={`max-w-[85%] rounded-[6px] px-3.5 py-2.5 text-sm leading-relaxed ${m.from === "bot" ? "bg-[var(--surface-2)] text-[var(--text)]" : "ml-auto bg-[#ededed] font-medium text-black"}`}>
                {m.text}
              </div>
            ))}
          </div>
          <div className="flex flex-wrap gap-1.5 px-4 pb-2">
            {QUICK.map((q) => (
              <button key={q} type="button" onClick={() => (q === "Talk to a specialist" ? onCallback() : send(q))}
                className="rounded-full border border-white/15 px-3 py-1.5 text-xs font-medium text-[#a1a1a1]">
                {q}
              </button>
            ))}
          </div>
          <form className="flex items-center gap-2 border-t border-[var(--border)] p-3" onSubmit={(e) => { e.preventDefault(); send(input); }}>
            <label htmlFor="chat-input" className="sr-only">Write a message to support chat</label>
            <input id="chat-input" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Write here…"
              className="min-w-0 flex-1 rounded-full border border-[var(--border)] bg-[#0a0a0a] px-4 py-2.5 text-sm outline-none focus:border-[#ff6b00]/60" />
            <button type="submit" aria-label="Send message"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#ededed] text-black"><I d={P.send} size={17} /></button>
          </form>
        </div>
      )}
      {!open && (
      <button type="button" aria-label="Open support chat" aria-expanded={open}
        onClick={() => onOpenChange(true)}
        className="fixed bottom-safe-offset-5 right-4 z-50 flex h-14 w-14 items-center justify-center rounded-full border border-white/15 bg-transparent text-[#ededed] shadow-[0_8px_30px_rgba(0,0,0,0.6)] sm:right-5">
        <I d={P.chat} size={25} />
      </button>
      )}
    </>
  );
}

