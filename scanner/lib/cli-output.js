const SEVERITY_ORDER = ["critical", "high", "medium", "low"];

function safeUrl(value) {
  if (typeof value !== "string") return value ?? null;
  try {
    const url = new URL(value);
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return value;
  }
}

function redactInventory(inventory) {
  if (!inventory || typeof inventory !== "object") return inventory ?? {};
  const copy = structuredClone(inventory);
  if (copy.headers && typeof copy.headers === "object") {
    for (const key of Object.keys(copy.headers)) {
      if (/^(set-cookie|cookie|authorization|proxy-authorization)$/i.test(key)) {
        copy.headers[key] = "[REDACTED]";
      }
    }
  }
  if (copy.http && typeof copy.http.finalUrl === "string") {
    copy.http.finalUrl = safeUrl(copy.http.finalUrl);
  }
  return copy;
}

export function makeCliReport(result, { full = true, generatedAt = new Date().toISOString() } = {}) {
  const findings = Array.isArray(result.findings) ? result.findings : [];
  const counts = Object.fromEntries(
    [...SEVERITY_ORDER, "info"].map((severity) => [
      severity,
      findings.filter((finding) => finding.severity === severity).length,
    ]),
  );
  return {
    schemaVersion: "1.0.0",
    scanner: { name: "VIGILA CLI", version: result.scannerVersion ?? "unknown", mode: "passive" },
    generatedAt,
    target: {
      domain: result.domain ?? null,
      url: safeUrl(result.url),
      httpStatus: result.status ?? null,
    },
    summary: {
      score: result.score ?? null,
      grade: result.grade ?? null,
      findings: findings.length,
      checks: result.checkCount ?? result.checks?.length ?? 0,
      counts,
    },
    findings: full ? findings : findings.slice(0, 2),
    ...(full ? {
      checks: result.checks ?? [],
      categoryScores: result.categoryScores ?? {},
      inventory: redactInventory(result.inventory),
      limitations: result.limitations ?? [],
      method: result.method ?? null,
    } : {}),
  };
}

export function shouldFail(report, { failUnder = 0, failOn = null } = {}) {
  if (failUnder > 0 && Number.isFinite(report.summary.score) && report.summary.score < failUnder) {
    return true;
  }
  if (!failOn) return false;
  const threshold = SEVERITY_ORDER.indexOf(failOn);
  if (threshold < 0) throw new Error(`Invalid --fail-on value: ${failOn}. Use critical, high, medium or low.`);
  return report.findings.some((finding) => {
    const severity = SEVERITY_ORDER.indexOf(finding.severity);
    return severity >= 0 && severity <= threshold;
  });
}
