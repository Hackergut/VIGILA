import { LEGAL } from "@/lib/legal";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Privacy Policy", description: "How VIGILA handles scan, contact and consent data. No trackers before consent.", path: "/privacy" });
export default function Page() {
  const d = LEGAL.privacy;
  return (<main className="legal"><p className="eyebrow">VIGILA / LEGAL</p><h1 style={{fontSize:40}}>{d.title}</h1>
  {d.body.map(([t,b]) => (<div key={t}><h3 style={{marginTop:28}}>{t}</h3><p>{b}</p></div>))}
  <p style={{marginTop:36}}><a href="/">← Back to VIGILA</a></p></main>);
}
