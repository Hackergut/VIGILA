<div align="center">

<img src="https://vigila-tols-verc.vercel.app/vigila-logo.png" alt="VIGILA" width="120" />

# VIGILA

**Cybersecurity and GDPR, done for you.**

Free passive scan → specialist call → every flaw intercepted, fixed, re-scanned.

[Live site](https://vigila-tols-verc.vercel.app) ·
[Free scan](https://vigila-tols-verc.vercel.app/free-scan) ·
[Docs](https://vigila-tols-verc.vercel.app/docs) ·
[Services](https://vigila-tols-verc.vercel.app/services) ·
[Blog](https://vigila-tols-verc.vercel.app/blog) ·
[Contact](https://vigila-tols-verc.vercel.app/contact)

</div>

---

## What is VIGILA?

**VIGILA is an open-core cybersecurity and GDPR website scanner** — passive security headers, TLS, cookies, consent and tracker checks for websites, with a free scan, an MIT open-core scanner CLI, and a done-for-you fix service. Built by [Hackergut](https://github.com/Hackergut) · [Portfolio](https://hackgut-portfolio.vercel.app).

Keywords: cybersecurity, GDPR scanner, website security scanner, security headers, cookie consent, privacy compliance, EU AI Act, Cyber Resilience Act.

VIGILA is an English, high-ticket, done-for-you cybersecurity and GDPR
service for companies that cannot afford a fine or a breach. GDPR fines
already apply today; December 2027 adds the EU AI Act and Cyber Resilience
Act deadlines on top.

The model is deliberately short:

1. **Scan** — a free passive scan of your public domain, teaser score in
   under a minute.
2. **Call** — a specialist walks the findings with you. No dashboard to learn.
3. **Fix** — the senior team fixes headers, cookies, consent, legal pages
   and exposed secrets, with your written approval and a re-scan as proof.

---

## The VIGILA Agent

The open-core scanner in `scanner/` is MIT and downloadable (see below). The commercial **VIGILA Agent** is installed, on your authorized domain, after
ownership verification:

Onboarding is handled by the VIGILA team after ownership verification of your domain. The open-core CLI in `scanner/` has no install command; it only scans (`scan`, `headers`, `dns`, `sandbox`).

| Capability | What it does |
|---|---|
| GDPR-specialist analysis | Art. 13/14 completeness, consent quality, reject-all, trackers before consent, international transfers, data minimisation, controller identity |
| Domain vulnerability finding | TLS, security headers, cookies, forms, exposed secrets, third-party scripts, DNS/email anti-spoofing (SPF, DMARC, DKIM, CAA) |
| Flaw interception | Every flaw found lands in one prioritized fix queue — nothing is reported and forgotten |

```text
OPEN-CORE SCANNER MIT · AGENT AUTHORIZATION VERIFIED FIRST
```

Enrollment returns a reference and a `queued` state for specialist
provisioning. The Agent is installed with you, not dropped on you.

---

## The free scan

The web scanner is an honest teaser:

- Passive checks only, on a public hostname, standard ports.
- Score plus at most two example findings shown publicly.
- Full findings stay locked behind the specialist call or the Agent.
- It is not GDPR certification and not legal advice. Pre-consent JavaScript
  tags, authenticated areas, APIs and internal documents need the
  specialist audit.

---

## Design system

One style, original colours, every layout following the same logic.
The Space design is the source of truth; this repo and the Vercel deploy
clone it to the letter — tokens, section order, backgrounds, logo, fade,
copy, prices.

| Token | Value | Use |
|---|---|---|
| `--bg` | `#000000` | page base |
| `--surface` | `#0a0a0a` | panels, alternate sections |
| `--surface2` | `#161616` | raised surfaces |
| `--text` | `#ededed` | primary text |
| `--dim` | `#a1a1a1` | secondary text |
| `--grey` | `#666666` | muted labels |
| `--accent` | `#ff6b00` | the only accent — VIGILA orange |
| `--warn` | `#ff9e45` | orange highlight step |

Base template (the approved screenshot, one layout stack everywhere):
sticky black navbar — exact logo + VIGILA, sector links Problem · Process ·
Attacks · Fines · Services · About · Pricing · FAQ · Blog · Contact,
Free callback outline + Free scan white pill — ASCII hero
"See every flaw before an attacker — or a regulator — does.", scan form,
then ordered sections following the same line. No corner letters, no pill
nav, no SEC index. Radius scale 6 / 12 / 24px, pill badges and CTAs.
OpenMono only for terminals and micro-labels.

Every sector has its own directory and page (see Pages). Documentation
lives only on `/docs` — never on the landing page.

The logo is the exact official mark — two orange wings forming a V —
used naked, never redrawn, recoloured, boxed or bordered. ASCII versions in terminals and footer trace that same shape; the hero
carries no duplicated ASCII logo (the exact logo sits in the navbar). The hero ASCII
fades with a radial mask (`130% 100% at 50% 34%`): delineated grey steps,
orange signal, no hard cut line on desktop or mobile.

---

## Pages

| Route | What |
|---|---|
| `/` | Landing: hero scan, problem, process, Agent, pricing, blog, FAQ, callback — no documentation |
| `/problem` | Six flaws AI-built sites ship with |
| `/process` | Scan → findings → fix → monitoring |
| `/attacks` | Live attack simulations + attack surface |
| `/fines` | GDPR fines, 2027 AI Act / CRA |
| `/services` | Audit & Fix, Shield, Guard, Sentinel, Agent |
| `/about` | Who VIGILA is, honest trust model |
| `/pricing` | Plans, excl. VAT |
| `/faq` | Plain-English answers |
| `/blog` | Real cybersecurity and GDPR news, sourced |
| `/contact` | Callback and contact |
| `/docs` | Documentation only: Agent install, scopes, checks, severity, GDPR checklist |
| `/careers` | Open roles |
| `/privacy` `/terms` `/cookies` `/licenses` | Legal pages |

Pricing shown on the site: Audit & Fix from €2,490 · Shield €490/mo ·
Guard €990/mo · Sentinel €1,990/mo, excl. VAT.

---

## Quickstart

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # production build
npm start
```

Environment (names only — values live in Vercel, never in this repo):

```bash
# .env.example
BLOB_READ_WRITE_TOKEN=      # Vercel Blob, private lead storage
NEXT_PUBLIC_SITE_URL=       # canonical URL for SEO/OG/JSON-LD, e.g. https://yourdomain.com
VIGILA_LOCAL_STATE=         # optional local dev: path to a JSON-lines lead log
```

Leads are stored in private Vercel Blob. Without the token the site still
renders; lead storage reports itself unconfigured instead of faking success.

---

## Project structure

```text
app/            Next.js routes — one directory per sector (problem, process,
               attacks, fines, services, about, pricing, faq, blog, contact,
               docs, careers, legal, api)
components/     BaseNav/BaseFooter, Shell, Terminal, DocsEditorial (/docs only)
lib/            scanner, leads, blog, legal content
public/         exact logo, fonts, editorial images, robots, sitemap
.commandcode/   Command Code project skills
.agents/        mirror of the same skills for other agents
```

---

## Agent Skills

This repo ships a project skill for Command Code and compatible agents:

```text
.commandcode/skills/vigila-agent/SKILL.md   # Command Code (project)
.agents/skills/vigila-agent/SKILL.md        # mirror, kept identical
```

Invoke it with `/vigila-agent` (or `/skill:vigila-agent`). It carries the
design tokens, the exact-logo rule, the installable-Agent model, scanner
honesty rules and the Space → repo → Vercel clone workflow, so every agent
that touches VIGILA builds the same VIGILA.

---

## Deploy

Vercel project `vigila` (team `tols-verc`), production
https://vigila-tols-verc.vercel.app. Deploys clone the approved Space
design to the letter and are verified READY with live token, logo and
Agent-copy checks before being called done.

---

## Binary assets

The GitHub snapshot connector accepts UTF-8 text only, so binary assets
(exact logo/icon/OG, `shield.webp`, `senior-team.webp`, OpenMono `.woff2`
fonts, `public/editorial/*.webp`, `app/icon.png`) live in the Vercel
deploy and locally, not yet in this repo. Upload them manually on GitHub
(or push with authorized SSH git) to complete the repo; until then the
README logo is served from the live site. The live site is unaffected.

---

## Honesty rules

- No invented clients, testimonials, certifications, team, legal identity
  or contacts. Stack logos mean "stacks checked", never clients.
- No guaranteed compliance, no fake countdowns, no inflated check counts:
  the declared number always matches the code that runs.
- Secrets never enter this repo, chat or reports — Vercel env only.

---

## Open-core scanner (MIT)

Passive GDPR + website security scanner: 44 weighted checks = 100 points, zero dependencies, Node >= 18.

```bash
git clone https://github.com/Hackergut/VIGILA.git
cd VIGILA/scanner
node bin/vigila.js scan example.com
```

Passive only, scan only domains you own or are authorized to test. Not GDPR certification, not legal advice. Agent, monitoring and specialist fixes are commercial. See `CONTRIBUTING.md`, `SECURITY.md`, issues labelled `good first issue`.
