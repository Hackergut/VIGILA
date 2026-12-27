# VIGILA open-source model

## Current repository license

The repository root contains an MIT license. It applies to the code and other copyrightable material distributed in this repository, subject to third-party rights and notices. It is not accurate to describe the current root license as applying only to scanner/.

Changing or removing the LICENSE file in a future commit does not retroactively revoke permissions already granted to recipients of earlier MIT-licensed copies. Before changing the licensing model, obtain legal review and preserve the provenance of all contributions.

## Current approach

For the initial community-validation phase:

- Keep this public repository under its existing MIT terms.
- Make the passive CLI the easiest community entry point.
- Publish clear scope, safety, privacy, limitations and contribution guidance.
- Keep paid value in the delivery of hosted operations, monitoring, support, specialist services, SLAs and other services that are not simply a relicense of existing MIT code.
- Do not claim that the existing repository is a closed-source/open-core codebase while its root MIT license covers the repository.

## Future proprietary components

If VIGILA later develops proprietary enterprise software, keep it in a separate repository with its own explicit license and access controls. Do not copy MIT-licensed code into that repository and assume it has become proprietary. Reuse of MIT code must retain the applicable copyright and license notices.

Before any future license split, review contributor ownership, third-party and transitive dependency licenses, image/font/logo/icon/dataset rights, historical releases, trademark policy, and customer/privacy obligations.

## Community safety

The scanner is passive by default. Users must own or have explicit permission to test a target. Reports may contain sensitive infrastructure information and must be handled accordingly. A scan score is not a penetration test, legal opinion, GDPR certification or guarantee of security.

## Release gate

Do not announce a stable release until the maintainer has completed the repository audit, verified the build and tests, reviewed the dependency/license inventory, checked for secrets and private data, and confirmed that all published assets may be redistributed.
