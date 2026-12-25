import { Shell, Cards } from "../../components/Shell";
import { STEPS } from "../../components/data";
export const metadata={title:"Process",description:"Scan, findings, fix, monitoring. Senior fixes with written approval and re-scan proof."};
export default function Page(){return <Shell eyebrow="PROCESS" title="Scan. Fix. Monitor." lead="One short line: free scan, specialist call, fixes, proof."><section><div className="wrap"><h2>How it works</h2><Cards items={STEPS.map(([n,t,p,k])=>[n+" · "+t,p+" "+k])}/></div></section></Shell>;}
