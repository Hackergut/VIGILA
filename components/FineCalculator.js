"use client";
import {useMemo,useState} from "react";
const eur=n=>new Intl.NumberFormat("en-GB",{style:"currency",currency:"EUR",maximumFractionDigits:0}).format(n);
export default function FineCalculator(){
 const [turnover,setTurnover]=useState(1000000); const [tier,setTier]=useState("high"); const [months,setMonths]=useState(6);
 const r=useMemo(()=>{const cap=tier==="high"?Math.max(20000000,turnover*.04):Math.max(10000000,turnover*.02);
  const scenario=Math.min(cap,Math.max(10000,turnover*(tier==="high"?.01:.005)));
  const guard=990*12, audit=2490; const delayCost=guard/12*months;
  return {cap,scenario,guard,audit,delayCost,ratio:scenario/guard};},[turnover,tier,months]);
 return <div className="card fine-calc" aria-label="GDPR fine calculator">
  <h3>What delay can cost.</h3><p>Illustrative exposure. Not a prediction.</p>
  <label>Global turnover <strong>{eur(turnover)}</strong><input type="range" min="100000" max="100000000" step="100000" value={turnover} onChange={e=>setTurnover(+e.target.value)}/></label>
  <div className="calc-row" role="group" aria-label="GDPR tier">
   <button className={tier==="high"?"btn small":"btn ghost small"} onClick={()=>setTier("high")}>Art.83(5) · €20M/4%</button>
   <button className={tier==="low"?"btn small":"btn ghost small"} onClick={()=>setTier("low")}>Art.83(4) · €10M/2%</button>
  </div>
  <label>Months exposed <strong>{months}</strong><input type="range" min="1" max="24" value={months} onChange={e=>setMonths(+e.target.value)}/></label>
  <div className="grid g3 calc-out">
   <div><span>Legal maximum</span><strong>{eur(r.cap)}</strong></div>
   <div><span>Illustrative scenario</span><strong className="warn">{eur(r.scenario)}</strong></div>
   <div><span>Guard / year</span><strong>{eur(r.guard)}</strong></div>
  </div>
  <p>Scenario = {r.ratio.toFixed(1)}× one year of Guard. Audit &amp; Fix from {eur(r.audit)}. Waiting {months} months saves only {eur(r.delayCost)} in cover — exposure stays open.</p>
  <p className="grey">Regulators weigh gravity, duration, intent, mitigation and cooperation. Fines are not automatic. This is not legal advice.</p>
  <a className="btn" href="#scanner">Scan free</a>
 </div>;
}
