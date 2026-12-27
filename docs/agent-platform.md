# VIGILA agent platform — implementation plan

## Existing foundation

The existing Next.js app already has a server-side 45-check passive scanner in
`lib/scanner45.js` and SSRF-conscious request helpers in `lib/scanner.js`.
The public `POST /api/scan` route intentionally returns a teaser only. Do not
replace that contract or expose full findings to unauthenticated visitors.

## Runtime

- Existing Next.js/Vercel application remains the dashboard and API.
- OpenAI Agents SDK coordinates specialist analysis.
- Existing 45-check scanner remains the first-party passive scanner.
- OWASP ZAP Baseline runs in a separate isolated container worker.
- PostgreSQL stores tenant/domain verification, scan jobs, findings,
  assessments, approvals and audit events.
- Long-running scan execution must be queued/durable; do not hold a Vercel
  request open while ZAP runs.

## Domain authorization

A domain is not authorized merely because it is named in a request. Before
enabling a hostname:
1. Create a pending domain record.
2. Issue a random DNS TXT or HTTP well-known challenge.
3. Verify the challenge from the server.
4. Mark the domain verified and record the verification event.
5. Add only the exact verified hostname to the scanner allowlist.
6. Re-check public DNS/IP resolution immediately before each scan and each
   redirect. Reject private, loopback, link-local, multicast and reserved IPs.

The initial hostname `vigila-tols-verc.vercel.app` remains pending until
control of the Vercel project/domain is confirmed.

## Agent workflow

1. Validate authenticated tenant membership and verified domain status.
2. Create a scan job and audit event.
3. Run the existing 45-check passive scanner.
4. Normalize the 45-check evidence, redact sensitive values and deduplicate
   findings by stable scanner ID + hostname.
5. Ask the security specialist to classify technical findings and confidence.
6. Ask the GDPR specialist to classify observed privacy signals and missing
   documentary evidence. It must not issue legal certification.
7. Generate developer remediation and retest criteria.
8. Persist results and expose a report to authorized tenant members.
9. Dispatch OWASP ZAP Baseline only as a separate durable job after queue,
   cancellation, worker isolation and tenant-scoped authorization exist.

The synchronous Vercel agent route intentionally runs only the existing
first-party passive scanner. The ZAP worker is not called from that request:
its runtime can exceed the Vercel route budget and must be queued separately.

Active scans and production modifications are separate approval-gated
capabilities and are not part of the first release.

## ZAP worker

Build `worker/zap-baseline` as a separate container using the official ZAP
stable image. Deploy it privately, require a long random bearer token, allow
only exact verified hostnames, enforce a scan timeout and return JSON only.
Never expose the ZAP API or worker endpoint publicly without authentication.

The ZAP baseline script performs spidering and passive scanning, not active
attacks. See https://www.zaproxy.org/docs/docker/baseline-scan/.

## Required environment

- `VIGILA_AGENT_MODEL`: enabled OpenAI model ID for Agents SDK.
- `VIGILA_ALLOWED_DOMAINS`: comma-separated exact verified hostnames.
- `VIGILA_ZAP_WORKER_URL`: private HTTPS worker origin.
- `VIGILA_ZAP_WORKER_TOKEN`: secret shared only by Vercel and worker.
- `DATABASE_URL`: private PostgreSQL connection string.
- `VIGILA_INTERNAL_API_TOKEN`: temporary admin/service API protection
  until dashboard authentication and tenant RBAC are wired.

Never commit environment values or scanner reports containing personal data.

## First acceptance tests

- Unverified hostname is rejected before any network request.
- Verified allowlisted hostname runs the 45-check scanner.
- Private/reserved DNS answers are rejected.
- ZAP worker rejects missing/incorrect bearer token.
- ZAP worker rejects unallowlisted domains and non-baseline profiles.
- ZAP worker returns normalized JSON and never returns raw process logs.
- Scanner and agent failures are stored as failed jobs, not successful scans.
- GDPR output distinguishes observations from legal conclusions.
- No public endpoint can retrieve another tenant's findings.


## CLI scanner hardening

The standalone scanner/ CLI remains a separate 44-check product from the
website's server-side 45-check scanner. The CLI now rejects custom ports,
embedded URL credentials, malformed/local hostnames and non-global address
ranges (including documentation and benchmarking ranges). Redirects are
validated hop-by-hop through the same safe fetch helper. The headers
subcommand must use that helper; it must never use automatic redirect
following. Run its regression suite with npm --prefix scanner test.

## Agent output contract

The scanner specialist returns the observed 45 findings, severity counts,
score, grade, target URL and coverage metadata. It must not infer counts from
the UI teaser response. Specialist analysis must preserve scanner IDs and
evidence provenance; unsupported claims are marked unknown, not filled in
by model inference.

## CLI automation contract

The CLI emits a versioned JSON envelope (schemaVersion 1.0.0) with scanner metadata, a stable target block, summary counts, findings and, in full mode, checks, category scores, inventory and limitations. Query strings and fragments are stripped from reported target URLs, and sensitive response headers such as Set-Cookie, Cookie and Authorization are redacted.

CI integrations can use:
- --fail-under 70: exit with status 2 when the score is below 70.
- --fail-on high: exit with status 2 for critical or high findings.
- --json: print the versioned JSON envelope to stdout.
- --json-file path.json or --out directory: write a machine-readable report.
- --html report.html: write the human-readable report.

Exit status 0 means the selected thresholds passed, 1 means the scan or arguments failed, and 2 means a configured quality/security threshold failed. The scanner is passive; a clean result is not a guarantee that the target is secure or GDPR-compliant.

## Evidence provenance

Scanner observations retain their stable scanner ID and evidence status. Specialist agents must preserve those IDs, distinguish observed evidence from missing evidence and manual verification, justify confidence, and avoid inventing affected versions, CVEs, exploitability or source-code locations. Remediation examples must be labelled illustrative when the target codebase was not provided.


## OpenAI Daybreak — internal-only integration

VIGILA includes a separately gated internal Daybreak analysis endpoint at
POST /api/internal/daybreak. It is protected by VIGILA_DAYBREAK_INTERNAL_TOKEN,
requires a verified allowlisted domain, accepts bounded scanner evidence,
redacts secret-like fields, and creates an Agents API session with
access_programs.cyber set to daybreak_red.

Required environment:
- OPENAI_API_KEY: key from the approved, named, non-default internal API project.
- VIGILA_DAYBREAK_ENABLED=1: leave disabled until the API organization and project are approved and enabled.
- VIGILA_DAYBREAK_MODEL: gpt-6-cyber by default; gpt-6.2-cyber requires separate model approval.
- VIGILA_DAYBREAK_PROGRAM=daybreak_red.
- VIGILA_DAYBREAK_INTERNAL_TOKEN: high-entropy service token.

Daybreak must remain restricted to VIGILA personnel doing authorised work on
assets VIGILA owns or is explicitly authorised to assess. It must not be used
for VIGILA customer-facing workflows, customer traffic, external users,
third-party access, or as a service exposed to customers. Do not connect this
route to the public dashboard or customer scan pipeline. Use a separate
standard-safeguards model path for customer-facing analysis. Daybreak approval
does not itself grant model access, Zero Data Retention, or GPT-6.2 Cyber
approval. For ZDR projects, Cyber models require validated Private Safety
Processing. Review OpenAI's current Daybreak Trusted Access documentation
before enabling this endpoint.

The route currently creates a dedicated Agents API session for the supplied
evidence; it does not run scanners or execute tools inside the session.
