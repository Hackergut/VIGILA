import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
import { PLANS } from "../../components/data";
import CheckoutButtons from "../../components/CheckoutButtons";
export const metadata = pageMeta({ title: "Pricing", description: "Audit & Fix from €2,490. Shield €490, Guard €990, Sentinel €1,990 per month, excl. VAT.", path: "/pricing" });
export default function Page(){return <Shell eyebrow="PRICING" title="Senior cover." lead="Prices excl. VAT. Free scan first, no dashboard to learn."><section><div className="wrap"><h2>Plans</h2><Cards items={PLANS.map(p=>[p.name+" — "+p.price+" "+p.per,p.feats.join(" · ")])}/><p style={{marginTop:24}}><a className="btn" href="/free-scan">Free scan</a> <a className="btn ghost" href="/contact">Free callback</a></p><div style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:16}}><CheckoutButtons plan="audit-fix"/><CheckoutButtons plan="shield"/><CheckoutButtons plan="guard"/><CheckoutButtons plan="sentinel"/></div><p className="grey">Checkout opens only after scope and price are confirmed. Prices excl. VAT.</p></div></section></Shell>;}
