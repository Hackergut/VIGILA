# Open-source readiness checklist

This is the release gate for the first public VIGILA Community release. Items are not complete merely because a document exists; each requires evidence and maintainer sign-off.

## 1. Repository and licensing

- [ ] Confirm repository visibility and intended default branch.
- [ ] Confirm root MIT license scope and copyright ownership.
- [ ] Review every contributor's rights and all copied/generated code.
- [ ] Generate a direct and transitive dependency license inventory.
- [ ] Review fonts, logos, icons, screenshots, images and datasets for redistribution rights.
- [ ] Confirm third-party notices are retained.
- [ ] Decide whether the current public monorepo remains MIT or whether future proprietary code is kept in a separate repository. Do not assume existing MIT grants can be revoked.

## 2. Secrets and private data

- [ ] Scan all tracked files and Git history for secrets.
- [ ] Rotate any credential that was ever committed; deleting it from HEAD is insufficient.
- [ ] Check environment files, logs, reports, fixtures, screenshots, test snapshots and deployment artifacts.
- [ ] Remove real customer domains, personal data and internal infrastructure details unless publication is authorized.
- [ ] Verify ignore rules and example environment files contain placeholders only.
- [ ] Enable GitHub secret scanning and push protection where available.

## 3. Security engineering

- [ ] Verify scanner allowlist, DNS/IP validation and redirect revalidation.
- [ ] Verify safe request timeouts, response-size limits and output redaction.
- [ ] Verify no form submissions, credential attempts or exploit payloads.
- [ ] Review SSRF, DNS rebinding, redirect and parser edge cases.
- [ ] Review agent tools and worker authentication independently.
- [ ] Ensure customer-facing endpoints cannot invoke internal-only capabilities.
- [ ] Document threat model, trust boundaries and known limitations.

## 4. Build and quality

- [ ] Make all CI jobs green from a clean checkout.
- [ ] Run scanner unit tests and worker tests.
- [ ] Run production build and type/lint checks where configured.
- [ ] Add regression tests for every fixed security issue.
- [ ] Add dependency update automation and security scanning.
- [ ] Verify the documented quickstart on a clean machine.

## 5. Community and release

- [ ] Publish accurate root and CLI READMEs.
- [ ] Publish security, contribution and community conduct policies.
- [ ] Add changelog and versioning policy.
- [ ] Add a support statement and issue templates.
- [ ] Add release notes and a reproducible release process.
- [ ] Confirm reports and telemetry do not leak secrets or personal data.
- [ ] Publish only after maintainer sign-off.

## Current known blockers

- Existing agent-platform CI run for commit 7a35fc5243fcf5bd7394c33b28edbecfa2b62a4b failed in both jobs. The archived job logs were unavailable during this review, so the cause is not yet established.
- Root README currently mixes the managed Agent story with the downloadable Community CLI story; these must be clearly distinguished.
- The root MIT license covers the repository, not just the scanner. The project must not market the current repository as scanner-only open core.
- Dependency, asset provenance and Git-history secret audits have not yet been completed.
