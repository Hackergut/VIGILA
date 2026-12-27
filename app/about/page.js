import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "About", description: "VIGILA: done-for-you website cybersecurity and GDPR fixes, senior specialists, plain English.", path: "/about" });
export default function Page() {
  return <Shell eyebrow="ABOUT VIGILA" title="Security, done for you." lead="We scan, explain in plain English, fix, and re-scan to prove it.">
    <section><div className="wrap"><h2>How we work</h2>
      <Cards items={[
        ["01 · Scan", "Free passive scan: headers, cookies, trackers, consent, legal pages, DNS and email. No exploitation, own sites only."],
        ["02 · Prioritize", "Findings ranked by real risk and GDPR exposure, with evidence — not a raw tool dump."],
        ["03 · Fix & verify", "Senior specialists apply the fixes, then re-scan. You see the score move."],
      ]} />
    </div></section>
    <section><div className="wrap"><h2>What we never do</h2>
      <p className="lead">No invented certifications, clients or testimonials. No guaranteed compliance claims. The scan is a passive teaser; full findings are walked through with a specialist.</p>
    </div></section>
  </Shell>;
}
