# Dependency licence audit

Status: **provisional — lockfile must be regenerated before sign-off**.

## Current lockfile snapshot

The currently committed root `package-lock.json` contains 196 package entries. The metadata currently records these SPDX licence expressions:

| Licence expression | Package entries |
|---|---:|
| MIT | 119 |
| Apache-2.0 | 22 |
| LGPL-3.0-or-later | 10 |
| Apache-2.0 AND LGPL-3.0-or-later AND MIT | 1 |
| Apache-2.0 AND LGPL-3.0-or-later | 3 |
| ISC | 17 |
| CC-BY-4.0 | 1 |
| BlueOak-1.0.0 | 5 |
| BSD-3-Clause | 3 |
| OFL-1.1 | 1 |
| MPL-2.0 | 11 |
| CC0-1.0 | 1 |
| 0BSD | 1 |
| MIT AND ISC | 1 |

No package entry in this snapshot has a missing `license` field. This is not yet a complete or release-grade inventory because the lockfile root dependency map is out of sync with `package.json`: `@openai/agents` and `zod` are declared in the manifest but not represented as root dependencies in the lockfile, and `@openai/agents` is absent from the package entries.

## Review points

- **LGPL-3.0-or-later:** the current tree includes optional platform-specific `@img/sharp-libvips-*` entries and related Sharp packages. Determine which packages are actually installed/distributed for each target and retain the applicable notices/source-offer obligations where relevant.
- **MPL-2.0:** review the 11 transitive package entries and confirm that modifications to MPL-covered files, if any, are handled under MPL terms.
- **CC-BY-4.0 / OFL-1.1 / BlueOak-1.0.0:** preserve attribution or other licence conditions where required.
- SPDX expressions containing `AND` represent combined obligations; do not flatten them to a single permissive licence.

## Required release process

1. Regenerate and commit the root lockfile using the package manager against the exact committed manifest.
2. Generate a fresh production and development dependency inventory with `license-checker` or an equivalent SPDX-aware tool.
3. Generate an SBOM (CycloneDX or SPDX) for the actual release artefact.
4. Review direct and transitive packages, optional platform packages, dual licences and any package with unknown/custom terms.
5. Publish a third-party notices file with the release if required.
6. Re-run OSV-Scanner and Trivy against the final lockfile and release artefact.

The root MIT licence applies to VIGILA-owned repository code; it does not override the licences of dependencies or third-party assets.
