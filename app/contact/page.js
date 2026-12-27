import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Contact", description: "Contact VIGILA: free callback, scan review, vulnerability disclosure.", path: "/contact" });
export default function Page() {
  return <Shell eyebrow="CONTACT" title="Talk to a specialist." lead="Start with the free scan, then a free callback — we call you at our expense.">
    <section><div className="wrap"><h2>Routes</h2>
      <Cards items={[
        ["Scan review", "Run the free scan on the homepage, then request the callback to unlock every finding, evidence and fix."],
        ["Callback", "Use the contact form on the homepage. Separate consents, no marketing without your opt-in."],
        ["Vulnerability disclosure", "Confidential. Use the homepage contact form with topic “Vulnerability disclosure”. Own sites only."],
      ]} />
      <p style={{ marginTop: 24 }}><a className="btn" href="/#contact">Open the contact form</a></p>
    </div></section>
  </Shell>;
}
