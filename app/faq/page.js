import { Shell, Cards } from "../../components/Shell";
import { FAQS } from "../../components/data";
export const metadata={title:"FAQ",description:"VIGILA questions: passive scan, fixes, pricing, data, 2027 deadlines."};
export default function Page(){return <Shell eyebrow="FAQ" title="Questions." lead="Plain English answers."><section><div className="wrap"><Cards items={FAQS}/></div></section></Shell>;}
