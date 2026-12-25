# VIGILA Scanner

[![License: MIT](https://img.shields.io/badge/License-MIT-orange.svg)](LICENSE)
[![Node >=18](https://img.shields.io/badge/Node-%3E%3D18-black.svg)](https://nodejs.org)
[![Zero dependencies](https://img.shields.io/badge/dependencies-0-black.svg)](#install)
[![Passive scan](https://img.shields.io/badge/scan-passive-orange.svg)](#safety)

Passive GDPR + website security scanner. 44 weighted checks, score /100, zero dependencies.

> Open core: scanner MIT. VIGILA Agent, monitoring and specialist fixes are commercial: https://vigila-tols-verc.vercel.app

## Demo

```bash
$ node bin/vigila.js scan example.com
VIGILA  example.com  score 56/100  grade C  21 problems
HIGH  Content-Security-Policy missing        GDPR Art. 32
HIGH  HSTS header missing                    GDPR Art. 32
HIGH  Privacy policy not linked              GDPR Art. 13/14
...
```

Real run 2026-12-25. Full JSON/HTML: `node bin/vigila.js scan example.com --out ./reports`

## Install
```bash
git clone https://github.com/Hackergut/VIGILA.git
cd VIGILA/scanner
node bin/vigila.js scan yoursite.com
node bin/vigila.js scan yoursite.com --fail-under 70  # CI gate
```

## Checks
TLS/HSTS, CSP/clickjacking/nosniff, cookies/consent, privacy/terms signals, forms, exposed secrets (redacted), security.txt, SPF/DMARC/DKIM/CAA.

## Safety
Passive only. No exploitation, login attempts, form submission. Scan only domains you own/are authorized to test. Not GDPR certification, not legal advice.

## Commercial
Audit & Fix from €2,490 · Shield €490/mo · Guard €990/mo · Sentinel €1,990/mo excl. VAT
https://vigila-tols-verc.vercel.app/pricing
