# Contributing to VIGILA

Thanks for helping improve VIGILA. Contributions should be focused, reproducible and safe.

## Before opening a pull request

1. Open or find an issue describing the change.
2. Fork the repository and create a focused branch.
3. Keep pull requests small and explain the motivation, implementation and test evidence.
4. Add or update tests for behavior changes and new scanner checks.
5. Update documentation and changelog notes where relevant.
6. Never include API keys, tokens, passwords, private reports, personal data or customer information.

## Local checks

From the repository root:

```bash
npm ci
npm --prefix scanner test
npm run test:worker
npm run build
```

The worker test command requires Python 3.12 or a compatible Python 3 installation. The application build may require environment variables for optional integrations; use placeholders and never commit real values.

## Scanner safety requirements

- Keep the Community scanner passive by default.
- No exploitation, brute force, credential testing, authentication bypass, form submission or intrusive probing.
- Never weaken hostname, DNS, IP-range or redirect validation to make a test pass.
- Tests must use local fixtures or systems the contributor controls.
- Findings must include evidence, remediation guidance and a false-positive consideration.
- Do not add a check that silently transmits scanned data to an external service.

## Code and dependency quality

- Follow the existing style and avoid unrelated formatting changes.
- Prefer maintained dependencies and explain new runtime dependencies.
- Check dependency licenses and security advisories before adding packages.
- Do not copy code, assets, documentation or datasets unless their license permits the intended use.
- Keep the root MIT license and third-party notices intact.

## Review

All contributions are subject to maintainer review. A passing CI run is necessary but does not by itself guarantee acceptance or security.
