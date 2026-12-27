import { LEGAL } from "@/lib/legal";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Terms of Service", description: "VIGILA terms: free passive scan, senior done-for-you fixes, authorised use, no guaranteed outcome.", path: "/terms" });
export default function Page() {
  const d = LEGAL.terms;
  return (<main className="legal"><p className="eyebrow">VIGILA / LEGAL</p><h1 style={{fontSize:40}}>{d.title}</h1>
  {d.body.map(([t,b]) => (<div key={t}><h3 style={{marginTop:28}}>{t}</h3><p>{b}</p></div>))}
  <p style={{marginTop:36}}><a href="/">← Back to VIGILA</a></p></main>);
}
