# VIGILA Community CLI

A free, open-source, passive website security and privacy-signal scanner.

The repository is currently published under the MIT License at its root. That license applies to the code distributed in this repository, not only the scanner subdirectory. See LICENSE and docs/OPEN_SOURCE_MODEL.md for the current project boundary and how future commercial services will be separated.

## Requirements

- Node.js 18 or newer
- npm (included with Node.js)
- No runtime npm dependencies in the scanner package

## Install from source

```bash
git clone https://github.com/Hackergut/VIGILA.git
cd VIGILA/scanner
npm test
npm link
vigila scan example.com
```

You can also run without installing the command globally:

```bash
node bin/vigila.js scan example.com
node bin/vigila.js scan example.com --json
node bin/vigila.js scan example.com --html report.html
```

## Scope

The CLI performs passive checks against a public website/domain. It does not exploit vulnerabilities, attempt logins, submit forms, brute-force credentials, or perform authenticated testing.

The scanner rejects localhost, IP literals and private/internal destinations, resolves all DNS answers, rejects mixed/private destinations, pins the validated address to each outbound HTTP/TLS connection, and revalidates every redirect hop. The separate ZAP worker is disabled by default until deployment-level egress isolation is configured. These safeguards reduce risk but do not replace authorization or a properly defined test scope.

**Only scan domains you own or have explicit written permission to test.** Do not use this tool to test third-party systems without authorization.

## What it checks

The current scanner documents checks for TLS, HTTP security headers, cookies and consent signals, legal-page signals, forms, exposure indicators, third-party scripts, and DNS/email configuration (including SPF, DMARC, DKIM and CAA). Exact check counts and scoring are implementation details and may change between releases; consult the output and changelog for the version you run.

## Limitations

- This is not a penetration test or a complete security audit.
- It does not establish GDPR compliance or provide legal advice.
- It cannot prove that tracking technologies are blocked before consent in every browser/session.
- Authenticated areas, APIs, databases, cloud infrastructure, internal networks, contracts, records of processing, DPIAs and organizational controls are outside a passive homepage scan.
- Findings may include false positives or false negatives; verify evidence before acting.

## Reports and privacy

Treat generated reports as potentially sensitive. They may contain hostnames, URLs, response metadata and security observations. Store and share them carefully. Do not submit reports containing personal data or secrets to public issues.

## Contributing and vulnerability reports

- Read CONTRIBUTING.md before opening a pull request.
- Read SECURITY.md to report vulnerabilities privately.
- See CODE_OF_CONDUCT.md for community expectations.

## Commercial services

VIGILA may offer separate managed security, monitoring and specialist services. Commercial services do not change the rights granted by the repository's MIT License for code already distributed here. Future proprietary components, if any, will be developed and distributed separately with clearly documented boundaries.

Project: https://github.com/Hackergut/VIGILA
