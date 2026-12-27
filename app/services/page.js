import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Services", description: "VIGILA services: free scan, Audit & Fix, Shield, Guard and Sentinel monitoring. Prices excl. VAT.", path: "/services" });
export default function Page() {
  return <Shell eyebrow="SERVICES" title="Scan. Fix. Watch." lead="One free scan, then done-for-you cover from €490/month excl. VAT.">
    <section><div className="wrap"><h2>Cover</h2>
      <Cards items={[
        ["Free passive scan", "Real score and problem counts, up to two example findings. Full evidence unlocks on a specialist call."],
        ["Audit & Fix — from €2,490", "One-time full audit and senior fixes: headers, CSP, cookies, consent, trackers, legal pages."],
        ["Shield — €490/month", "Monitoring and alerts when headers, trackers or certificates drift."],
        ["Guard — €990/month", "Monitoring plus recurring fixes applied by senior specialists."],
        ["Sentinel — €1,990/month", "Dedicated team, priority response, continuous verification."],
        ["VIGILA Agent", "Installable GDPR specialist agent for your domains: finds vulnerabilities and every flaw to fix, with evidence and a fix plan. Install from the homepage."],
      ]} />
      <p style={{ marginTop: 24 }}><a className="btn ghost" href="/pricing">Full pricing →</a></p>
    </div></section>
  </Shell>;
}
