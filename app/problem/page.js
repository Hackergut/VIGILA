import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
import { AI_PROBLEMS } from "../../components/data";
export const metadata = pageMeta({ title: "Problem", description: "The flaws AI-built websites ship with: trackers before consent, missing headers, exposed secrets, insecure cookies.", path: "/problem" });
export default function Page(){return <Shell eyebrow="PROBLEM" title="Six flaws. Shipped by default." lead="AI builders ship fast. Security and GDPR are left behind."><section><div className="wrap"><h2>What we find</h2><Cards items={AI_PROBLEMS.map(([t,p,fix,tag])=>[t+" · "+tag,p+" Fix: "+fix])}/></div></section></Shell>;}
