# VIGILA Community release checklist

A release is not ready until every blocking item has evidence and maintainer sign-off.

## Security and correctness
- [ ] Scanner DNS pinning and redirect tests pass on Node.js 22.
- [ ] ZAP worker remains disabled unless deployment-level egress policy is independently enforced and tested.
- [ ] Worker authentication, request size and timeout tests pass.
- [ ] CodeQL, Gitleaks, Semgrep, Trivy and OSV-Scanner reports are reviewed and triaged.
- [ ] Full Git-history secret scan is complete; rotate any confirmed exposed credentials.
- [ ] No active scanning, exploit payloads or unauthorized targets in the Community path.

## Build and supply chain
- [ ] Regenerated package-lock.json is committed and `npm ci` succeeds from a clean checkout.
- [ ] Scanner and worker tests pass.
- [ ] Production build passes.
- [ ] Dependency vulnerability and full licence inventories are reviewed.
- [ ] SPDX or CycloneDX SBOM is generated for the release.
- [ ] Third-party notices are complete.

## Assets and legal
- [ ] Every image has documented source and redistribution permission, or has been removed/replaced.
- [ ] Third-party logos comply with their brand/trademark terms.
- [ ] Font licence notices are retained where relevant.
- [ ] Root MIT scope is accurately described; dependency and third-party licences remain respected.

## Community
- [ ] README quickstart verified on a clean machine.
- [ ] SECURITY.md, CONTRIBUTING.md, CODE_OF_CONDUCT.md and SUPPORT.md are accurate.
- [ ] Issue templates and coordinated disclosure path work.
- [ ] Changelog and release notes are prepared.
- [ ] Open-source Cyber Defense application is reviewed with accurate maintainer details and measured project metrics.

## Publication control
- [ ] Maintainer explicitly approves the tag/release.
- [ ] No production deployment or PR merge is performed as part of this checklist without separate explicit authorization.
