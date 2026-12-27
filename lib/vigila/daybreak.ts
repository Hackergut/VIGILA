import { z } from "zod";
import { assertAuthorizedDomain } from "./scope";

const FindingSchema = z.object({
  scannerId: z.string().max(120),
  severity: z.enum(["critical", "high", "medium", "low", "info"]).optional(),
  title: z.string().max(500).optional(),
  evidence: z.string().max(8_000).nullable().optional(),
  evidenceStatus: z.enum(["observed", "missing", "requires_manual_verification"]).optional(),
}).passthrough();

const RequestSchema = z.object({
  domain: z.string().min(3).max(253),
  question: z.string().max(4_000).optional(),
  findings: z.array(FindingSchema).max(100),
});

const CYBER_MODELS = new Set(["gpt-6-cyber", "gpt-6.2-cyber", "gpt-5.6-cyber"]);

function redactEvidence(value: unknown): unknown {
  if (typeof value === "string") {
    return value
      .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, "Bearer [REDACTED]")
      .replace(/(?:sk|rk)-[A-Za-z0-9_-]{16,}/g, "[REDACTED_API_KEY]")
      .replace(/((?:password|passwd|secret|api[_-]?key|access[_-]?token)\s*[:=]\s*)[^\s,;]+/gi, "$1[REDACTED]")
      .replace(/((?:set-cookie|cookie)\s*:\s*)[^\r\n]+/gi, "$1[REDACTED]");
  }
  if (Array.isArray(value)) return value.map(redactEvidence);
  if (!value || typeof value !== "object") return value;
  const output: Record<string, unknown> = {};
  for (const [key, child] of Object.entries(value as Record<string, unknown>)) {
    if (/authorization|cookie|set-cookie|token|password|secret|api[-_]?key/i.test(key)) {
      output[key] = "[REDACTED]";
    } else {
      output[key] = redactEvidence(child);
    }
  }
  return output;
}

export async function createInternalDaybreakSession(input: unknown) {
  if (process.env.VIGILA_DAYBREAK_ENABLED !== "1") {
    throw new Error("VIGILA Daybreak is disabled. Enable it only after OpenAI approves an internal-only API project.");
  }

  const apiKey = process.env.OPENAI_API_KEY;
  const model = process.env.VIGILA_DAYBREAK_MODEL || "gpt-6-cyber";
  const program = process.env.VIGILA_DAYBREAK_PROGRAM || "daybreak_red";

  if (!apiKey) throw new Error("OPENAI_API_KEY is not configured.");
  if (!CYBER_MODELS.has(model)) throw new Error("VIGILA_DAYBREAK_MODEL must be an approved Cyber model ID.");
  if (program !== "daybreak_red") throw new Error("Cyber models require the Daybreak Red access program.");

  const parsed = RequestSchema.parse(input);
  const domain = await assertAuthorizedDomain(parsed.domain);
  const safeFindings = redactEvidence(parsed.findings);

  const payload = {
    agent: {
      model,
      instructions: [
        "You are VIGILA's internal cybersecurity analysis assistant.",
        "This session is for authorised defensive security work by VIGILA personnel only.",
        "Analyse only the supplied scanner evidence for the verified, allowlisted asset.",
        "Do not perform network requests, active exploitation, credential attacks, persistence, evasion, or actions against third-party systems.",
        "Preserve scanner IDs. Separate observed evidence from hypotheses and missing evidence.",
        "Do not invent vulnerabilities, CVEs, affected versions, source paths, or proof of exploitability.",
        "For each finding give confidence with rationale, impact, remediation, and a safe retest criterion.",
        "Never claim GDPR compliance or security certification."
      ].join("\n"),
    },
    access_programs: { cyber: program },
    environment: { type: "none" },
    input: [
      "Internal VIGILA defensive assessment.",
      "Verified asset: " + domain,
      "Analyst question: " + (parsed.question || "Prioritise the supplied findings and propose safe remediation and retesting."),
      "Evidence JSON:",
      JSON.stringify(safeFindings),
    ].join("\n\n"),
  };

  const response = await fetch("https://api.openai.com/v1/agents/sessions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify(payload),
    cache: "no-store",
    signal: AbortSignal.timeout(55_000),
  });

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const code = typeof body?.error?.code === "string" ? body.error.code : "daybreak_request_failed";
    const message = typeof body?.error?.message === "string" ? body.error.message : "OpenAI Daybreak request failed.";
    throw new Error(`${response.status} ${code}: ${message}`);
  }

  return {
    ok: true,
    model: body.model || model,
    accessProgram: body.access_programs?.cyber || program,
    sessionId: body.id || null,
    status: body.status || "created",
    response: body,
  };
}
