# VIGILA security audit toolchain

This document separates tools that can run in public CI from optional vendor platforms. All scanning must remain within assets and repositories the operator owns or is explicitly authorised to assess.

## Automated checks configured for this repository

| Tool | Coverage | Role |
|---|---|---|
| GitHub CodeQL | JavaScript/TypeScript and Python static analysis | Detect code-level security patterns in CI |
| Gitleaks | Secrets and credentials in repository history | Detect accidentally committed secrets; any confirmed exposure must be rotated, not merely deleted |
| OpenSSF Scorecard | Open-source repository security practices | Measure branch protection, CI, dependency updates, token permissions and release hygiene |
| Dependabot | npm dependency update alerts and PRs | Keep direct dependencies updated |
| VIGILA tests | Scanner and ZAP worker regression tests | Validate VIGILA-specific behaviour |
| OWASP ZAP Baseline | Passive web application baseline checks | Additional authorised HTTP surface checks; not an active penetration test |

The GitHub security workflow now configures CodeQL, Gitleaks, OpenSSF Scorecard, Semgrep CE, Trivy, OSV-Scanner and CycloneDX SBOM generation. Configuration is not evidence of a successful scan: review the latest workflow run and artifacts before marking a control complete. The workflow is an additional signal, not a certification. Review each alert and retain evidence of triage. Third-party GitHub Actions in the two workflows are pinned to full commit SHAs (with the corresponding release tag in a comment). Re-verify the commit SHA against the upstream release whenever an action is updated.

## Optional independent tools

- **Semgrep CE** — additional SAST rules for JavaScript/TypeScript, Python and framework-specific patterns.
- **Trivy** — filesystem, dependency, container, IaC, secret and SBOM scanning. Use it for container and deployment artefacts as those become part of the supported build.
- **OSV-Scanner** — dependency vulnerability checks against OSV data.
- **Syft** — generate SBOMs for release artefacts; pair with a vulnerability scanner.
- **OWASP ZAP** — keep baseline passive by default. Any active profile must be separately scoped, approved and isolated.
- **Orca Security** — optional commercial AppSec/CNAPP assessment. No Orca connector or account access has been confirmed for this VIGILA audit, so no Orca assessment has been executed. Orca documents SAST, SCA, secret detection, IaC and container scanning, plus cloud-context risk prioritisation. Its VS Code AppSec extension advertises local scanning but requires an Orca API token. Treat Orca as an independent vendor assessment, not as a substitute for reproducible OSS CI. Before connecting a repository or cloud account, review the plan, data handling, permissions, retention and applicable privacy terms.

## Suggested audit sequence

1. Run CodeQL, Gitleaks and Scorecard on the repository and inspect every result.
2. Run Semgrep, Trivy and OSV-Scanner locally or in isolated CI; export machine-readable results.
3. Generate an SBOM and review direct/transitive dependency licences and advisories.
4. Inspect the full Git history for secrets and rotate any credential confirmed to have been exposed.
5. Review scanner SSRF boundaries, DNS rebinding, redirect handling, response limits, timeouts, sensitive-output redaction and worker egress restrictions.
6. Review all assets, fonts, icons, logos and screenshots for ownership or compatible licences.
7. Validate build, unit tests and deployment configuration before any public release.

## Interpretation

A clean SAST/dependency scan does not prove the application is secure. Automated tools have false positives and false negatives, and they do not establish GDPR compliance. VIGILA's website scanner is passive and limited in coverage; full application, cloud, authenticated and organisational audits require separate scope and evidence.
