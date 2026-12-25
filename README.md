<div align="center">

<img src="public/vigila-logo.png" alt="VIGILA" width="120" />

# VIGILA

**Cybersecurity and GDPR, done for you.**

Free passive scan → specialist call → every flaw intercepted, fixed, re-scanned.

[Live site](https://vigila-tols-verc.vercel.app) ·
[Services](https://vigila-tols-verc.vercel.app/services) ·
[Blog](https://vigila-tols-verc.vercel.app/blog) ·
[Contact](https://vigila-tols-verc.vercel.app/contact)

</div>

---

## What is VIGILA?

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

The CLI is not downloadable. There is no public zip and no download button.

What you install is the **VIGILA Agent**, on your authorized domain, after
ownership verification:

```bash
vigila install yoursite.com
```

| Capability | What it does |
|---|---|
| GDPR-specialist analysis | Art. 13/14 completeness, consent quality, reject-all, trackers before consent, international transfers, data minimisation, controller identity |
| Domain vulnerability finding | TLS, security headers, cookies, forms, exposed secrets, third-party scripts, DNS/email anti-spoofing (SPF, DMARC, DKIM, CAA) |
| Flaw interception | Every flaw found lands in one prioritized fix queue — nothing is reported and forgotten |

```text
NO PUBLIC DOWNLOAD · AUTHORIZATION VERIFIED FIRST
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

Layout logic (pattern adapted from
[matt765/Tailcast](https://github.com/matt765/Tailcast), MIT — logic only,
never its colours): clean navbar with centred links and orange CTA,
centred hero with the score panel as a dashboard below, alternating
sections in a 1200px container, rounded cards, centred pricing with the
Guard card raised. Radius scale 6 / 12 / 24px, pill badges and CTAs.
OpenMono only for terminals and micro-labels.

The logo is the exact official mark — two orange wings forming a V —
used naked, never redrawn, recoloured, boxed or bordered. ASCII versions
in the hero, terminals and footer trace that same shape. The hero ASCII
fades with a radial mask (`130% 100% at 50% 34%`): delineated grey steps,
orange signal, no hard cut line on desktop or mobile.

---

## Pages

| Route | What |
|---|---|
| `/` | Hero scan, Agent, services, pricing, sanctions calculator, blog, FAQ, callback |
| `/about` | Who VIGILA is, honest trust model |
| `/services` | Audit & Fix, Shield, Guard, Sentinel |
| `/blog` | Real cybersecurity and GDPR news, sourced |
| `/careers` | Open roles |
| `/contact` | Callback and contact |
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
BLOB_READ_WRITE_TOKEN=
```

Leads are stored in private Vercel Blob. Without the token the site still
renders; lead storage reports itself unconfigured instead of faking success.

---

## Project structure

```text
app/            Next.js routes (home, about, services, blog, legal, api)
components/     Shell, Terminal (ASCII logo/neofetch), charts, effects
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

## Honesty rules

- No invented clients, testimonials, certifications, team, legal identity
  or contacts. Stack logos mean "stacks checked", never clients.
- No guaranteed compliance, no fake countdowns, no inflated check counts:
  the declared number always matches the code that runs.
- Secrets never enter this repo, chat or reports — Vercel env only.
