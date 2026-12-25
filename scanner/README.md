# VIGILA CLI — GDPR Scanner Specialist

Zero dependencies. Node.js 18+. Passive and safe: no exploitation, brute force, login attempts, form submission or intrusive probing. Scan only sites you own or are authorised to test.

![VIGILA](assets/vigila-logo.png)

## What it really checks — 44 scored checks

- **Transport:** HTTPS, HTTP→HTTPS redirect, TLS certificate trust/expiry, TLS protocol, HSTS presence and quality, mixed content.
- **Browser security:** CSP presence/quality, clickjacking, nosniff, Referrer-Policy, Permissions-Policy, COOP, CORS, Cache-Control.
- **Cookies & consent:** cookie flags/lifetime inventory (values never shown), tracker inventory, consent mechanism, reject-all, CMP detection, cookie policy.
- **Transparency:** privacy and terms discovery, page fetch, completeness signals for controller/contact, purposes, legal basis, rights, retention, processors, transfers, DPO and complaints.
- **Forms & data:** form method/action, personal fields, password fields, consent checkbox, privacy link at collection, unsafe submission.
- **Exposure & supply chain:** secret-like patterns (values redacted), source maps, version disclosure, SRI, third-party scripts and external-host footprint.
- **Governance:** security.txt contact/expiry/policy, robots.txt, sitemap.
- **Email & DNS:** SPF, DMARC enforcement, DKIM on common selectors, MX, CAA, dangling CNAME, MTA-STS and TLS-RPT inventory.

Score is weighted to 100 with category scores, evidence, remediation and GDPR/ePrivacy references.

## Install / run

```bash
cd vigila-cli
npm link          # optional: exposes `vigila`
node bin/vigila.js --help
```

## Commands

```bash
vigila scan example.com
vigila scan example.com --json
vigila scan example.com --html vigila-report.html
vigila scan vigila-tols-verc.vercel.app --out ./reports
vigila scan example.com --out ./reports --fail-under 70   # CI: exit 2 below threshold
vigila headers example.com
vigila dns example.com
vigila sandbox
vigila sandbox tracker
```

`--out` writes both JSON and HTML. The HTML report is self-contained and embeds the exact official VIGILA logo from `assets/vigila-logo.png`.

## Safety model

- Public hostnames only; IP addresses, localhost and private/internal hosts are rejected.
- DNS answers are checked for private addresses before fetching; redirects are revalidated, max 3 hops.
- Response bodies are capped; cookie values and secret values are never printed.
- No form is submitted, no credentials are tried, no payload is injected.
- Sandbox scenarios are local simulations only.

## Limitations — read before selling or certifying

This is a passive homepage-level specialist review, not a legal opinion or GDPR certification. Authenticated areas, APIs, databases, backups, contracts, records of processing, DPIAs and internal access controls require a full audit. Static HTML cannot prove tags stay blocked before consent; verify in a clean browser profile with network recording. DKIM uses common selectors only.

## Test

```bash
npm test
npm run scan:example
npm run scan:vigila
```
