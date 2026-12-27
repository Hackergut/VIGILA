# Open-source Cyber Defense application — VIGILA

Status: **draft for maintainer review; not submitted**.

## Project summary

VIGILA is an early-stage open-source project for passive website security and privacy-signal assessment. Its Community CLI inspects publicly observable website configuration and produces machine-readable and human-readable reports. It is designed to avoid exploitation, credential attacks, brute force and form submission.

The wider VIGILA codebase also contains an AI-assisted assessment workflow. Its use is constrained by domain ownership/authorization checks and internal service authentication. The Community scanner is not a penetration test, a GDPR certification or a substitute for an expert audit.

## Public-benefit objective

The project aims to make baseline web security and privacy signals easier to inspect for small organisations, maintainers and developers who may not have access to enterprise security tooling. Planned public contributions include:
- transparent passive checks and reproducible reports;
- clear evidence, limitations and remediation guidance;
- regression tests for SSRF and DNS-rebinding protections;
- dependency, secret and source-code scanning in public CI;
- coordinated vulnerability disclosure and community contribution processes.

## Safety commitments

- Scan only systems owned by the operator or explicitly authorised for assessment.
- No exploit payloads, credential guessing, brute force or form submissions in the Community workflow.
- Public/internal destination protections, DNS pinning and redirect-by-redirect validation.
- The ZAP worker remains disabled unless its deployment has independently enforced private-IP blocking and allowlisted-host egress controls.
- No customer-facing Daybreak Trusted Access integration. Any future product integration must follow the applicable partner programme and approval process.
- Reports may contain sensitive hostnames, URLs and findings; minimise collection and sharing.

## What support would enable

If selected, support would be used for:
1. independent security review and remediation of the scanner/worker;
2. reproducible CI, dependency/SBOM and licence auditing;
3. improving documentation, tests and coordinated disclosure;
4. maintaining the public Community scanner and responding to security reports.

## Evidence to collect before submission

- [ ] Public repository URL and exact release/tag.
- [ ] Maintainer identity and contact details.
- [ ] Clear licence and third-party notices.
- [ ] Green CI evidence and latest CodeQL/Gitleaks/OSV/Trivy/Semgrep results.
- [ ] Full Git-history secret scan and remediation/rotation evidence if needed.
- [ ] Asset provenance audit.
- [ ] DNS pinning and worker egress-isolation tests.
- [ ] Download/install usage, community contributors and adoption metrics (do not estimate or invent these).
- [ ] Roadmap, budget/use-of-support statement and maintainer capacity.

## Application narrative (editable draft)

VIGILA is an open-source project developing a passive website security and privacy-signal scanner for developers and smaller organisations. It focuses on transparent checks, evidence-backed findings and actionable remediation while deliberately avoiding exploitation, login attempts, brute force and form submission. We are building reproducible security CI, dependency and SBOM auditing, coordinated disclosure practices, and regression tests for SSRF and DNS-rebinding protections. Support would help us obtain independent security review, strengthen the scanner and its worker isolation, and maintain a reliable Community tool that makes baseline security observations more accessible. We will publish measured adoption and security results as the project matures; we do not claim penetration-testing coverage or GDPR certification.

This application text must be updated with real maintainer details and project metrics before submission.
