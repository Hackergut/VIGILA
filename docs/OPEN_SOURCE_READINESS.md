# Open-source readiness checklist

This is the release gate for the first public VIGILA Community release. Items are not complete merely because a document exists; each requires evidence and maintainer sign-off.

## 1. Repository and licensing

- [ ] Confirm repository visibility and intended default branch.
- [ ] Confirm root MIT license scope and copyright ownership.
- [ ] Review every contributor's rights and all copied/generated code.
- [ ] Generate a direct and transitive dependency license inventory.
- [ ] Review fonts, logos, icons, screenshots, images and datasets for redistribution rights.
- [ ] Confirm third-party notices are retained.
- [x] Licensing decision confirmed by maintainer: keep MIT for all code already in this repository; develop any future proprietary Enterprise modules in a separate repository. Do not assume existing MIT grants can be revoked.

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

- **Build blocker — npm lockfile drift:** root `package.json` declares `@openai/agents` and `zod`, but the committed lockfile does not fully represent the manifest. CI now regenerates a candidate lockfile and uploads it as an artifact, but that generated file must be reviewed and committed before release.
- **Scanner DNS rebinding mitigation implemented:** every HTTP/HTTPS hop now resolves all A/AAAA answers, rejects the hostname if any answer is non-public, and pins the selected validated address to the actual Node HTTP/TLS connection. TLS probing uses the same pinned lookup. Regression tests cover mixed public/private DNS answers and the pinned resolver callback. CI must pass these tests before sign-off.
- **Container supply-chain item:** the ZAP Dockerfile currently uses the mutable `ghcr.io/zaproxy/zaproxy:stable` tag. Trivy now scans the built worker image, but pin the base image to a verified digest before a hardened release.
- **ZAP worker intentionally fail-closed:** the worker returns HTTP 503 unless `VIGILA_ZAP_EGRESS_POLICY=allowlisted-hosts-only` is set. Do not set this variable until the hosting environment enforces private/reserved-IP egress blocking and restricts redirect destinations to the approved host. The flag is an operator attestation, not a firewall.
- The Daybreak internal route had an incorrectly escaped Bearer-token regex. This was corrected on the readiness branch, extracted into a shared constant-time authorization helper, and covered by regression tests. It must remain disabled until the organization/project is approved.
- **Asset provenance blocker:** raster images and third-party logo components are inventoried in `docs/ASSET_PROVENANCE.md`; source and redistribution rights still need evidence or replacement.


- Latest GitHub Actions runs for the readiness PR still fail before any step executes: raw job records show `runner_id: 0`, no runner name and empty step lists across app CI, CodeQL, Gitleaks, Scorecard and the Semgrep/Trivy/OSV job. This is a GitHub runner provisioning/infrastructure failure signal, not a test result. No code tests or security scans have completed.
- CI now bootstraps a candidate lockfile with `npm install --package-lock-only`, then runs `npm ci`; the candidate lockfile and dependency reports are uploaded as artifacts. This is a temporary validation path only: the generated lockfile still needs maintainer review and a commit to the branch.
- Semgrep CE, Trivy, OSV-Scanner and CycloneDX SBOM generation are configured in CI but not yet executed successfully.
- No Orca account/connector was confirmed; no independent Orca audit has been run.
- Root README now distinguishes the managed Agent from the Community CLI.
- The root MIT license covers the repository, not just the scanner. The project must not market the current repository as scanner-only open core.
- Dependency licence inventory is provisional until the lockfile is regenerated; the tracked raster assets still require provenance evidence. Full Git-history secret scan is not yet confirmed.
