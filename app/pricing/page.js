import { Shell, Cards } from "../../components/Shell";
import { PLANS } from "../../components/data";
export const metadata={title:"Pricing",description:"Audit & Fix from €2,490. Shield €490, Guard €990, Sentinel €1,990 per month, excl. VAT."};
export default function Page(){return <Shell eyebrow="PRICING" title="Senior cover." lead="Prices excl. VAT. Free scan first, no dashboard to learn."><section><div className="wrap"><h2>Plans</h2><Cards items={PLANS.map(p=>[p.name+" — "+p.price+" "+p.per,p.feats.join(" · ")])}/><p style={{marginTop:24}}><a className="btn" href="/#scanner">Free scan</a> <a className="btn ghost" href="/contact">Free callback</a></p></div></section></Shell>;}
