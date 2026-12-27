import { assertPublicHost, publicHostname } from "@/lib/scanner";

const configuredDomains = () =>
  (process.env.VIGILA_ALLOWED_DOMAINS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);

export async function assertAuthorizedDomain(input: string): Promise<string> {
  const domain = publicHostname(input);
  if (!domain) throw new Error("Enter a valid public domain.");

  const allowed = configuredDomains();
  if (!allowed.includes(domain)) {
    throw new Error(
      "This domain is not enabled for VIGILA scanning. Complete domain ownership verification and add the exact hostname to VIGILA_ALLOWED_DOMAINS first.",
    );
  }

  await assertPublicHost(domain);
  return domain;
}
