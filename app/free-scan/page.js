"use client";import{useEffect,useState}from"react";import{BaseNav,BaseFooter}from"../../components/BaseNav";import CheckoutButtons,{captureAttribution,getAttribution,track}from"../../components/CheckoutButtons";
export default function Page(){const[domain,setDomain]=useState("");const[state,setState]=useState({s:"idle"});const[lead,setLead]=useState({name:"",email:"",phone:"",consent:false});const[done,setDone]=useState("");
useEffect(()=>{captureAttribution();track("pageview");},[]);
async function scan(e){e.preventDefault();if(!domain.trim())return;setState({s:"loading"});track("scan_start",{domain:domain.trim()});
try{const r=await fetch("/api/scan",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({url:domain})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Scan failed.");setState({s:"done",r:d});track("scan_done",{domain:d.domain,score:d.score});try{sessionStorage.setItem("vigila-scan",JSON.stringify({domain:d.domain,score:d.score,grade:d.grade,problems:d.problems}));}catch{}}catch(err){setState({s:"error",e:err.message});}}
async function submitLead(e){e.preventDefault();track("form_start",{domain:state.r?.domain});try{const r=await fetch("/api/lead",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({type:"callback",...lead,site:state.r?.domain||domain,plan:"Guard",topic:`Unlock scan findings — ${state.r?.domain||domain}`,scan:state.r?{domain:state.r.domain,score:state.r.score,grade:state.r.grade,problems:state.r.problems}:null,attribution:getAttribution()})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Could not save.");setDone(d.ref);track("lead",{domain:state.r?.domain,score:state.r?.score});}catch(err){setState({s:"done",r:state.r,e:err.message});}}
const r=state.r;
return <><BaseNav onCallback={()=>document.getElementById("lead")?.scrollIntoView({behavior:"smooth"})}/><main className="hero" style={{minHeight:"auto",padding:"120px 0 80px"}}><div className="wrap" style={{maxWidth:760,textAlign:"center"}}>
<p className="eyebrow">FREE PASSIVE SCAN · 45 CHECKS</p><h1 style={{fontSize:"clamp(36px,6vw,64px)",lineHeight:1.05}}>See your site flaws before an attacker does.</h1>
<p className="dim">Because AI-built sites ship trackers, missing headers and weak cookies by default. Passive scan, nothing installed, score in about 30 seconds.</p>
<form className="scanbox" onSubmit={scan} style={{marginTop:28}}><input value={domain} onChange={e=>setDomain(e.target.value)} placeholder="yoursite.com" inputMode="url" autoComplete="url" aria-label="Your website domain"/><button className="btn hero-scan-btn" disabled={state.s==="loading"}>{state.s==="loading"?"Scanning…":"Check my site free"}</button></form>
{state.s==="error"&&<p className="err" role="alert">{state.e}</p>}
{r&&<section className="card" style={{marginTop:32,textAlign:"left"}}><p className="mono grey">{r.domain}</p><h2 style={{fontSize:56,margin:"8px 0"}}>{r.score}/100 <span className="warn">{r.grade}</span></h2><p>{r.problems} problems · {r.passing}/{r.checkCount} checks passing. Full findings and exact fixes unlock on a free specialist call — because evidence without a fix plan does not protect you.</p>
{(r.examples||[]).map(f=><p key={f.title} className="mono dim">[{f.severity}] {f.title} · {f.gdpr}</p>)}
{done?<p className="success">Callback booked. Reference {done}. We confirm scope before any payment or change.</p>:
<form id="lead" onSubmit={submitLead} style={{display:"grid",gap:10,marginTop:20}}>
<input required placeholder="Name" value={lead.name} onChange={e=>setLead({...lead,name:e.target.value})} style={{padding:14,background:"#0a0a0a",border:"1px solid #262626",color:"#ededed",borderRadius:6}}/>
<input required placeholder="Phone for callback" value={lead.phone} onChange={e=>setLead({...lead,phone:e.target.value})} style={{padding:14,background:"#0a0a0a",border:"1px solid #262626",color:"#ededed",borderRadius:6}}/>
<input placeholder="Email (optional)" value={lead.email} onChange={e=>setLead({...lead,email:e.target.value})} style={{padding:14,background:"#0a0a0a",border:"1px solid #262626",color:"#ededed",borderRadius:6}}/>
<label className="chk"><input type="checkbox" required checked={lead.consent} onChange={e=>setLead({...lead,consent:e.target.checked})}/> I agree to be contacted about this scan. Campaign attribution may be shared with Push.House to measure the ad. Marketing consent is separate.</label>
{state.e&&<p className="err">{state.e}</p>}<button className="btn">Unlock findings on free call</button><CheckoutButtons plan="guard" scan={r}/></form>}
</section>}
<p className="grey mono" style={{marginTop:24}}>PASSIVE ONLY · DOMAINS YOU OWN OR MAY AUDIT · NO GUARANTEED OUTCOME</p>
</div></main><BaseFooter/></>;}
