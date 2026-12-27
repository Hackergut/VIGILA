/* Vercel client for the exact Space UI.
 *
 * Same call shapes and response shapes as the Muse Space actions
 * (scanSite / submitLead / requestAgentInstall / getNews /
 * translateTexts), backed by this app's own API routes:
 *   scanSite            -> POST /api/scan           { domain }
 *   submitLead          -> POST /api/lead           (existing Blob lead
 *                                                    store + Push.House
 *                                                    postback, mapped)
 *   requestAgentInstall -> POST /api/agent-install
 *   getNews             -> POST /api/news           { refresh }
 *   translateTexts      -> POST /api/translate      { texts }
 * No @hatch/space-sdk anywhere: plain fetch, typed locally. */

export type ScanFinding = {
  id: string;
  category: string;
  title: string;
  status: "pass" | "warn" | "fail";
  severity: "critical" | "high" | "medium" | "low" | "ok";
  locked: boolean;
};

export type ScanResult = {
  ok: boolean;
  error: string | null;
  domain: string;
  finalUrl: string | null;
  score: number | null;
  grade: string | null;
  problems: number;
  lockedProblems: number;
  counts: { critical: number; high: number; medium: number; low: number; ok: number };
  categoryCounts: Array<{ category: string; problems: number; total: number }>;
  findings: ScanFinding[];
  meta: {
    statusCode: number | null;
    responseMs: number | null;
    cookies: number;
    trackers: number;
    https: boolean;
    scannedAt: string | null;
    cached: boolean;
    checks: number;
    thirdParties: number;
    dnsDomain: string | null;
  };
};

export type SubmitLeadArgs = {
  name?: string;
  email?: string;
  phone?: string;
  website?: string;
  plan?: string;
  message?: string;
  source: "form" | "chat" | "exit-intent" | "pricing" | "threat-brief";
  consent: true;
  marketingConsent?: boolean;
};

export type AgentScope = "gdpr" | "vulnerabilities" | "fix-queue";

export type RequestAgentInstallArgs = {
  name: string;
  email: string;
  domain: string;
  scopes: AgentScope[];
  cadence: "continuous" | "daily" | "weekly";
  stack?: string;
  authorized: true;
  consent: true;
};

export type AgentInstallResult = {
  ok: true;
  reference: string;
  domain: string;
  status: "queued";
  scopes: AgentScope[];
  cadence: "continuous" | "daily" | "weekly";
  nextSteps: string[];
};

export type NewsResult = {
  ok: boolean;
  stale: boolean;
  fetchedAt: string | null;
  sources: string[];
  items: Array<{
    id: string;
    title: string;
    summary: string;
    source: string;
    category: "hacker" | "crypto" | "official";
    publishedAt: string;
    url: string;
  }>;
};

type Responses = {
  scanSite: ScanResult;
  submitLead: { ok: boolean; id: number; ref?: string };
  requestAgentInstall: AgentInstallResult;
  getNews: NewsResult;
  translateTexts: { translations: string[] };
};

/** Space-compatible response typing: ApiResponse<typeof api, "scanSite">. */
export type ApiResponse<TApi, K extends keyof Responses> = Responses[K];
export type ApiRequest<TApi, K extends string> = K extends "scanSite"
  ? { domain: string }
  : K extends "submitLead"
    ? SubmitLeadArgs
    : K extends "requestAgentInstall"
      ? RequestAgentInstallArgs
      : K extends "getNews"
        ? { refresh?: boolean }
        : K extends "translateTexts"
          ? { texts: string[] }
          : never;

const ATTRIBUTION_KEYS = [
  "utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term",
  "click_id", "site_id", "camp_id", "price", "country", "device",
  "browser", "format",
] as const;

/* Push.House / campaign attribution, same keys and storage as the
 * existing Vercel funnel (components/CheckoutButtons.js), so leads
 * from the Space home keep their click_id and the postback fires. */
function captureAttribution(): Record<string, string> {
  try {
    const stored = JSON.parse(sessionStorage.getItem("vigila-attribution") || "{}") as Record<string, string>;
    const q = new URLSearchParams(window.location.search);
    let changed = false;
    for (const k of ATTRIBUTION_KEYS) {
      const v = q.get(k);
      if (v) { stored[k] = v; changed = true; }
    }
    if (changed) sessionStorage.setItem("vigila-attribution", JSON.stringify(stored));
    return stored;
  } catch {
    return {};
  }
}

async function postJson<T>(path: string, body: unknown): Promise<T> {
  const res = await fetch(path, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (!res.ok) {
    throw new Error(data?.error || "Request failed. Please try again.");
  }
  return data;
}

export const api = {
  scanSite(args: { domain: string }): Promise<ScanResult> {
    return postJson<ScanResult>("/api/scan", { domain: args.domain });
  },

  async submitLead(args: SubmitLeadArgs): Promise<Responses["submitLead"]> {
    /* Map the Space source onto the existing /api/lead types without
     * losing the original source: it is kept in `topic` when the
     * mapped type would otherwise hide it, and `source` is stored
     * verbatim by the route. Callback requests arrive as source
     * "form" with a "Callback — …" plan (and possibly no email), so
     * they must take the callback validation path, not contact. */
    const isCallback =
      (args.plan ?? "").startsWith("Callback") || Boolean(args.phone && !args.email);
    const type =
      args.source === "chat" ? "chat"
      : args.source === "exit-intent" ? "exit-intent"
      : args.source === "threat-brief" ? "threat-brief"
      : isCallback ? "callback"
      : "contact";
    const data = await postJson<{ ok: boolean; ref?: string }>("/api/lead", {
      type,
      source: args.source,
      name: args.name,
      email: args.email,
      phone: args.phone,
      site: args.website,
      plan: args.plan,
      topic: args.source === "pricing" ? "Pricing request" : undefined,
      message: args.message,
      consent: args.consent,
      marketing: Boolean(args.marketingConsent),
      attribution: captureAttribution(),
    });
    return { ok: data.ok, id: 0, ref: data.ref };
  },

  requestAgentInstall(args: RequestAgentInstallArgs): Promise<AgentInstallResult> {
    return postJson<AgentInstallResult>("/api/agent-install", {
      ...args,
      attribution: captureAttribution(),
    });
  },

  getNews(args: { refresh?: boolean }): Promise<NewsResult> {
    return postJson<NewsResult>("/api/news", { refresh: Boolean(args.refresh) });
  },

  translateTexts(args: { texts: string[] }): Promise<Responses["translateTexts"]> {
    return postJson<Responses["translateTexts"]>("/api/translate", { texts: args.texts });
  },
};
