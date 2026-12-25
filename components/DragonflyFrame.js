"use client";
import { useState } from "react";
export const SECTIONS=[
["00","Index","#index","Every section, one index."],
["01","GDPR fines","/fines","What a flaw can cost under GDPR."],
["02","How it works","#fixes","Scan. Fix. Monitor."],
["03","Live terminal","#ascii-scanner","The attacker view, live."],
["04","VIGILA Agent","/agent","Installed on authorized domains. Every flaw intercepted."],
["05","Docs","/docs","45 passive checks, documented."],
["06","Pricing","/pricing","Audit & Fix from \u20ac2,490."],
["07","Senior team","/about","Senior specialists, not a dashboard."],
["08","Trust","#trust","Proof, not promises."],
["09","Blog","/blog","Real news. Verified sources."],
["10","FAQ","#faq","Straight answers."],
["11","Contact","/contact","Free callback. No pressure."]];
export function CornerLetters(){return <div className="corner-letters" aria-hidden="true"><span className="cl tl">V</span><span className="cl tr">G</span><span className="cl bl">L</span><span className="cl br">A</span><span className="cl-plus top">+</span><span className="cl-plus bottom">+</span></div>}
export function SecHead({n,title}){return <div className="sec-head" aria-hidden="true"><span className="sec-num">{n}</span><span className="sec-title">{title}</span><span className="sec-label">SEC-{n}</span></div>}
export function IndexSection(){return <section id="index" className="index-section"><SecHead n="00" title="Index"/><div className="wrap">{SECTIONS.slice(1).map(([n,t,h,d])=><a key={n} className="index-row" href={h}><span className="index-sec">SEC-{n}</span><span className="index-title">{t}</span><span className="index-desc">{d}</span><span className="index-mark" aria-hidden="true">\u259a</span></a>)}</div></section>}
export function PillNav({home="#top",onCallback}){const[open,setOpen]=useState(false);return <header className="pill-wrap"><div className="pill-nav"><a className="pill-mark" href={home} aria-label="VIGILA home"><img src="/vigila-logo.png" alt="" aria-hidden="true" width="30" height="26"/></a><span className="pill-dots" aria-hidden="true">{[0,1,2,3,4].map(i=><i key={i}/>)}</span><button className="pill-menu-btn" type="button" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"CLOSE":"MENU"}<span aria-hidden="true">{open?"\u00d7":"\u2261"}</span></button></div>{open&&<nav className="pill-menu" aria-label="Sections">{SECTIONS.map(([n,t,h])=><a key={n} href={h.startsWith("#")&&home==="/" ? "/"+h : h} onClick={()=>setOpen(false)}><span className="pill-sec">SEC-{n}</span><span>{t}</span><span aria-hidden="true">\u2192</span></a>)}<div className="pill-menu-cta">{onCallback&&<button className="btn ghost small" onClick={()=>{setOpen(false);onCallback();}}>Free callback</button>}<a className="btn small" href={home==="/"?"#scanner":"/#scanner"} onClick={()=>setOpen(false)}>Free scan</a></div></nav>}</header>}
