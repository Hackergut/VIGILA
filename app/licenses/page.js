import { LEGAL } from "@/lib/legal";
import { pageMeta } from "../../lib/metadata";
export const metadata = pageMeta({ title: "Licenses & Attributions", description: "VIGILA licenses: open standards, OpenMono typeface, open-source software and trademark attributions.", path: "/licenses" });
export default function Page() {
  const d = LEGAL.licenses;
  return (<main className="legal"><p className="eyebrow">VIGILA / LEGAL</p><h1 style={{fontSize:40}}>{d.title}</h1>
  {d.body.map(([t,b]) => (<div key={t}><h3 style={{marginTop:28}}>{t}</h3><p>{b}</p></div>))}
  <p style={{marginTop:36}}><a href="/">← Back to VIGILA</a></p></main>);
}
