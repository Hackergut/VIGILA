import { Agent, run, tool } from "@openai/agents";
import { z } from "zod";
import { scanSite45 } from "@/lib/scanner45";
import { assertAuthorizedDomain } from "./scope";

const model = process.env.VIGILA_AGENT_MODEL;
if (!model) {
  // Fail at run time with an explicit configuration error, not during build.
}

const runPassiveScan = tool({
  name: "run_vigila_passive_scan",
  description:
    "Run VIGILA's existing 45-check passive scanner on an ownership-verified, allowlisted domain. Never run on unverified assets.",
  parameters: z.object({ domain: z.string().min(3).max(253) }),
  async execute({ domain }) {
    const authorizedDomain = await assertAuthorizedDomain(domain);
    const result = await scanSite45(authorizedDomain);
    const rawFindings = Array.isArray(result.findings) ? result.findings : [];
    const findings = rawFindings.map((finding: any, index: number) => ({
      ...finding,
      scannerId: typeof finding.id === "string" ? finding.id : "unidentified-" + (index + 1),
      evidence: typeof finding.evidence === "string" ? finding.evidence : null,
      evidenceStatus: typeof finding.evidence === "string" && finding.evidence.length > 0 ? "observed" : "missing",
      confidence: "unassessed",
    }));
    const counts = { critical: 0, high: 0, medium: 0, low: 0, ok: 0 };
    for (const finding of findings) {
      const severity = finding.severity;
      if (Object.hasOwn(counts, severity)) counts[severity] += 1;
    }
    return {
      ok: result.ok === true,
      domain: result.domain,
      finalUrl: result.finalUrl,
      score: result.score,
      grade: result.grade,
      problems: result.problems,
      counts,
      findings,
      evidenceContractVersion: "1.0.0",
      meta: result.meta,
      coverage: { checks: result.meta?.checks ?? findings.length, mode: "passive", scanner: "VIGILA 45-check" },
    };
  },
});

export const scannerAgent = new Agent({
  name: "VIGILA Scanner",
  model,
  instructions: `
You operate VIGILA's authorized passive scanning workflow.
Run only the VIGILA 45-check passive scanner in this synchronous agent flow.
Do not invoke container scanners here: long-running tools must be dispatched
through a durable scan-job queue with tenant authorization and cancellation.
Do not use active scans, exploit payloads, brute force, or denial of service.
Return only observed results; label scanner errors and unknowns explicitly.
`,
  tools: [runPassiveScan],
});

export const securityAgent = new Agent({
  name: "VIGILA Security Analyst",
  model,
  instructions: `
You are an application security analyst. Analyse supplied scanner evidence,
map relevant findings to OWASP guidance, distinguish configuration warnings
from exploitable vulnerabilities, and assess confidence, impact and remediation.

For every conclusion, preserve the exact scannerId and quote or accurately
summarize its supplied evidence. Mark evidenceStatus as missing when no
supporting observation exists. Confidence must be high, medium or low and
must be justified by the evidence; never treat the scanner's "unassessed"
confidence as a model finding. Do not invent paths, payloads, exploitability,
affected versions, CVEs or runtime behaviour. A missing header is a
configuration observation, not proof of an exploit.
`,
});

export const gdprAgent = new Agent({
  name: "VIGILA GDPR Specialist",
  model,
  instructions: `
You assess observable privacy and GDPR transparency signals under Regulation
(EU) 2016/679. Separate technical observations, documentary evidence,
missing evidence and legal questions. For every observation preserve its
scannerId and supplied evidence; do not infer unseen processing activities,
consent behaviour or business practices. Label evidence as observed,
missing or requires manual verification. Cite GDPR articles only where the
evidence supports the mapping. A public-site scan cannot certify compliance
or establish the controller's actual processing, lawful basis, retention,
processor contracts or transfer safeguards. Never provide a compliance
guarantee or claim to be a lawyer/DPO.
`,
});

export const remediationAgent = new Agent({
  name: "VIGILA Remediation Engineer",
  model,
  instructions: `
You are a secure software remediation engineer. For each finding, reference
its exact scannerId and distinguish confirmed defects from hardening advice.
Provide the smallest safe code/configuration change, affected layer, regression
risk and a concrete test that proves the fix. If framework, language or source
files are not supplied, provide a clearly labelled illustrative patch rather
than pretending to know the repository implementation. Do not change production
systems or create commits; recommendations only. Do not expose secrets or
personal data.
`,
});

export const vigilaOrchestrator = new Agent({
  name: "VIGILA",
  model,
  instructions: `
You coordinate VIGILA's security and GDPR assessment. First require the
domain to pass the scanner's ownership-verification allowlist. Delegate
technical evidence collection to the scanner specialist, then request separate
security and GDPR analyses. Keep evidence-backed facts distinct from
hypotheses. Preserve scanner IDs end-to-end. Every reported issue must include
the source scanner ID, observed evidence or an explicit missing-evidence label,
confidence with rationale, impact, remediation and retest criteria. If the
scanner did not observe a fact, say "not assessed" instead of inferring it.
Prioritize by severity and confidence. Never claim a domain is
secure or GDPR-compliant based on a scan. Return an executive summary,
technical findings, GDPR observations, remediation plan and explicit
coverage limitations. Active testing and production changes require separate
human approval and are not available in this workflow.
`,
  tools: [
    scannerAgent.asTool({
      toolName: "collect_security_evidence",
      toolDescription: "Collect passive security and privacy evidence for an authorized domain.",
    }),
    securityAgent.asTool({
      toolName: "analyse_security_findings",
      toolDescription: "Analyse technical scanner findings and remediation priority.",
    }),
    gdprAgent.asTool({
      toolName: "assess_gdpr_evidence",
      toolDescription: "Assess observable GDPR and privacy evidence without claiming certification.",
    }),
    remediationAgent.asTool({
      toolName: "prepare_remediation_plan",
      toolDescription: "Prepare developer-focused fixes and retest criteria.",
    }),
  ],
});

export async function runVigilaAssessment(domain: string) {
  await assertAuthorizedDomain(domain);
  if (!model) throw new Error("Set VIGILA_AGENT_MODEL to an enabled OpenAI model ID.");
  const result = await run(
    vigilaOrchestrator,
    `Assess the authorized domain ${domain}. Collect passive scanner evidence,
analyse security and GDPR separately, and prepare a prioritized remediation plan.
Do not perform active testing or modify the website.`,
  );
  return result.finalOutput;
}
