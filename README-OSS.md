# VIGILA Scanner (open core)

Passive GDPR + website security scanner. Free, MIT.

> Open core: this scanner is MIT. The VIGILA Agent, managed monitoring,
> specialist analysis and fix service are commercial:
> https://vigila-tols-verc.vercel.app

## Install
```bash
git clone https://github.com/Hackergut/VIGILA.git
cd VIGILA/scanner
node bin/vigila.js scan example.com
```
Node >= 18. Zero dependencies.

## What it checks
44 weighted passive checks = 100 points: TLS, security headers, cookies,
consent signals, legal pages, exposed paths, DNS/email anti-spoofing
(SPF/DMARC/DKIM/CAA). Passive only: public homepage/domain, no exploitation,
no authenticated testing. Not GDPR certification, not legal advice.
Scan only domains you own or are authorized to test.

## Commercial
Audit & Fix, Shield, Guard, Sentinel — specialist fixes with re-scan proof.
https://vigila-tols-verc.vercel.app/pricing

## Contributing / Security
See CONTRIBUTING.md and SECURITY.md.
