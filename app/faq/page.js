import { Shell, Cards } from "../../components/Shell";
import { pageMeta } from "../../lib/metadata";
import { FAQS } from "../../components/data";
export const metadata = pageMeta({ title: "FAQ", description: "VIGILA questions: passive scan, fixes, pricing, data, 2027 deadlines.", path: "/faq" });
export default function Page(){return <Shell eyebrow="FAQ" title="Questions." lead="Plain English answers."><section><div className="wrap"><Cards items={FAQS}/></div></section></Shell>;}
