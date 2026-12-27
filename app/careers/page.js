import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Careers", description: "Work with VIGILA: senior security specialists who fix, not just report.", path: "/careers" });
export default function Page() {
  return <Shell eyebrow="CAREERS" title="Fix, don't just report." lead="Senior specialists who explain risk in plain English and close findings.">
    <section><div className="wrap"><h2>Who we look for</h2>
      <Cards items={[
        ["Web security", "Headers, CSP, cookies, consent and tracker hygiene on real production sites."],
        ["GDPR practice", "Privacy/terms completeness, consent quality, transfers and minimisation — evidence based."],
        ["Plain English", "Every finding explained so a founder understands the risk and the fix."],
      ]} />
      <p className="lead" style={{ marginTop: 24 }}>No open listings are published right now. Introduce yourself via the contact page and we will reply if there is a fit.</p>
      <p><a className="btn" href="/contact">Introduce yourself</a></p>
    </div></section>
  </Shell>;
}
