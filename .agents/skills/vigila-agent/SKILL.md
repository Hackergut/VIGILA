---
name: vigila-agent
description: Work on VIGILA (cybersecurity + GDPR done-for-you service) with its original design system, editorial layout logic, installable Agent model and honest scanner rules. Use for any VIGILA page, section, component, copy, deploy or repo change.
---

# VIGILA Agent

Expert playbook for this repository. Read it before changing VIGILA.

## What VIGILA is

- English, high-ticket, done-for-you cybersecurity + GDPR service.
- Funnel: free passive scan (teaser) → specialist call → Audit & Fix / Shield / Guard / Sentinel.
- Live: https://vigila-tols-verc.vercel.app
- The Space design is the source of truth. This repo and the Vercel deploy
  clone the Space design **to the letter**: tokens, section order, backgrounds,
  logo, fade, copy, prices. Changes are born in the Space first, then cloned here.

## Design system (original colours, one style)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#000000` | page base |
| `--surface` | `#0a0a0a` | panels, alternate sections |
| `--surface2` | `#161616` | raised surfaces |
| `--text` | `#ededed` | primary text |
| `--dim` | `#a1a1a1` | secondary text |
| `--grey` | `#666666` | muted labels |
| `--accent` | `#ff6b00` | the only accent (VIGILA orange) |
| `--warn` | `#ff9e45` | orange highlight step |

Rules:

- No Tailcast indigo, no blue-grey, no yellow/amber theme, no colour outside
  the palette above. Tailcast (matt765/Tailcast, MIT) is layout logic only:
  clean navbar with centred links + orange CTA, centred hero, score panel as
  dashboard below, alternating sections in a 1200px container, rounded cards,
  centred pricing with the Guard card raised.
- Dragonfly-style setup, VIGILA identity (structure pattern only — never
  Dragonfly copy/artwork/branding): black ASCII hero, fixed serif corner
  letters V · G · L · A, central pill nav (exact logo + orange dots + MENU
  opening the SEC index), numbered sections SEC-01…SEC-11 (orange number,
  centred title), editorial Index SEC-00 hairline rows with orange hover.
- One layout logic everywhere: 1200px container, consistent section rhythm,
  alternating `#000000` / `#0a0a0a` with delineated breaks, radius scale
  6px compact / 12px cards+inputs / 24px large / pill badges+CTA.
- Primary CTA: solid orange. Secondary: outline. Never two competing accents.
- OpenMono only for terminals and micro-labels.
- Hero ASCII: grey steps delineated (`#3a3a3a` / `#666666` / `#a1a1a1` /
  `#ededed`) with orange signal, radial fade mask
  `130% 100% at 50% 34%`, no hard cut line, desktop and mobile.
- Every new component uses VIGILA colours only.

## Logo (exact, official)

- `public/vigila-logo.png` is the official mark: two orange wings forming a V.
  Byte-identical to the supplied reference. Never redraw, recolour, stretch,
  box, pill or border it.
- ASCII versions (hero, terminals, neofetch, footer) must trace that exact
  two-wing shape: negative V, notch, pointed tips, orange `#ff6b00`.
- Exactly ONE ASCII logo in the hero. A duplicated block banner above/below
  it is a defect — remove it, keep the single exact mark.

## Agent model (no downloadable CLI)

- The CLI is **not** downloadable. No download button, no zip, no
  `vigila-cli.zip` in `public/`, no public download CTA anywhere.
- What exists is the **installable VIGILA Agent** on an authorized domain,
  after ownership verification:
  - GDPR-specialist analysis (Art. 13/14 completeness, consent quality,
    reject-all, trackers before consent, transfers, minimisation).
  - Domain vulnerability finding (headers, TLS, cookies, forms, exposed
    secrets, third parties, DNS/email anti-spoofing).
  - Every intercepted flaw lands in a prioritized fix queue.
- Copy pattern: `vigila install yoursite.com`,
  `NO PUBLIC DOWNLOAD · AUTHORIZATION VERIFIED FIRST`.
- Enrollment is a real form with a reference and `queued` state for
  specialist provisioning. Never fake an instant install.

## Scanner honesty

- Web scan is a passive teaser: score + at most 2 example findings public,
  full findings locked behind the call / Agent.
- Declared check count must match the code that actually runs on that
  surface. Never inflate the number.
- Passive homepage scan is not GDPR certification and not legal advice.
  Say so. Pre-consent JS tags, authenticated areas, APIs and internal
  documents need the specialist / Agent audit.
- Only scan public hostnames on standard ports, revalidate every redirect,
  never show secret values (type only, redacted).

## Editorial layout

Write sections like a good docs page (the Agent Skills pattern):

1. One clear title, one-sentence definition.
2. `---` rules between chapters, numbered eyebrows (`[04] // VIGILA AGENT`).
3. Tables for tokens, checks, plans. Code blocks for commands.
4. Short paragraphs, concrete nouns, no buzzword filler.
5. Every claim real: no invented clients, testimonials, certifications,
   team names, legal identity, VAT or contacts. Stack logos mean
   "stacks checked", never clients.

## Repo hygiene

- This repo is Next.js only (`app/`, `components/`, `lib/`, `public/`).
  Astro template residue from the initial commit (`src/`, `.astro/`,
  `astro.config.mjs`, `tsconfig.json`, Tailcast template files) must be
  deleted, never extended.
- Binary assets cannot ride the UTF-8 snapshot connector; declare them
  missing in the README until uploaded manually / via authorized SSH git.

## Workflow

1. Read the current Space design / this skill before editing.
2. Make the smallest change that keeps the one-style system intact.
3. Check rendered desktop **and** mobile before calling it ready:
   hero fade, logo, navbar, pricing, chat (auto-start, icon-only launcher,
   must not blur the page), footer with no internal links.
4. Build locally (`npm run build`), then deploy to Vercel project `vigila`
   (team `tols-verc`) and verify READY + live tokens/logo/agent copy.
5. Secrets only in Vercel env / secure flows. Never in chat, code, README,
   commits or reports. `.env.example` lists names only.
6. No spend, domain change, Ads or sales launch without Sergut's explicit
   ok on market, budget and message. Prices in the page are assistant-set
   until Sergut confirms them exactly.

## Skill locations

- Project skill: `.commandcode/skills/vigila-agent/SKILL.md` (this file).
- Mirror for other agents: `.agents/skills/vigila-agent/SKILL.md`.
- Keep both copies identical in the same commit.
- Invoke with `/vigila-agent` or `/skill:vigila-agent` in Command Code.
