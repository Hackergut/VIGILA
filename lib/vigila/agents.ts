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
    return {
      ok: result.ok,
      domain: result.domain,
      score: result.score,
      grade: result.grade,
      counts: result.counts,
      findings: result.findings,
      meta: result.meta,
    };
  },
});

const runZapBaseline = tool({
  name: "run_zap_baseline",
  description:
    "Run OWASP ZAP Baseline passive spider and passive rules on a verified allowlisted domain. This is not an active exploit scan.",
  parameters: z.object({ domain: z.string().min(3).max(253) }),
  async execute({ domain }) {
    const authorizedDomain = await assertAuthorizedDomain(domain);
    const endpoint = process.env.VIGILA_ZAP_WORKER_URL;
    const token = process.env.VIGILA_ZAP_WORKER_TOKEN;
    if (!endpoint || !token) {
      throw new Error("OWASP ZAP worker is not configured. Set VIGILA_ZAP_WORKER_URL and VIGILA_ZAP_WORKER_TOKEN.");
    }

    const response = await fetch(new URL("/scan", endpoint), {
      method: "POST",
      headers: {
        "content-type": "application/json",
        authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ domain: authorizedDomain, profile: "baseline" }),
      signal: AbortSignal.timeout(210_000),
      cache: "no-store",
    });
    if (!response.ok) {
      throw new Error(`ZAP worker failed with HTTP ${response.status}.`);
    }
    return response.json();
  },
});

export const scannerAgent = new Agent({
  name: "VIGILA Scanner",
  model,
  instructions: `
You operate VIGILA's authorized passive scanning workflow.
Always run the VIGILA 45-check scanner first. Run ZAP Baseline only
when the ZAP worker is configured and the domain passed authorization.
Do not use active scans, exploit payloads, brute force, or denial of service.
Return only observed results; label scanner errors and unknowns explicitly.
`,
  tools: [runPassiveScan, runZapBaseline],
});

export const securityAgent = new Agent({
  name: "VIGILA Security Analyst",
  model,
  instructions: `
You are an application security analyst. Analyse supplied scanner evidence,
map relevant findings to OWASP guidance, distinguish configuration warnings
from exploitable vulnerabilities, assign confidence, impact and remediation.
Never invent proof of exploitability or report a missing header as an exploit.
`,
});

export const gdprAgent = new Agent({
  name: "VIGILA GDPR Specialist",
  model,
  instructions: `
You assess observable privacy and GDPR transparency signals under Regulation
(EU) 2016/679. Separate technical observations, documentary evidence,
missing evidence and legal questions. A public-site scan cannot certify
GDPR compliance or establish the controller's actual processing, lawful basis,
retention, processor contracts or transfer safeguards. Cite the relevant
GDPR articles only where evidence supports the mapping. Never provide a
compliance guarantee or claim to be a lawyer/DPO.
`,
});

export const remediationAgent = new Agent({
  name: "VIGILA Remediation Engineer",
  model,
  instructions: `
You are a secure software remediation engineer. For each confirmed finding,
provide the smallest safe code/configuration change, affected layer, regression
risk and a test that proves the fix. Do not change production systems or
create commits; recommendations only. Do not expose secrets or personal data.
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
hypotheses. Prioritize by severity and confidence. Never claim a domain is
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
