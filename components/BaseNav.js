"use client";
import { useState } from "react";
import { LangToggle } from "./I18n";
export const SECTORS=[["Problem","/problem"],["Process","/process"],["Attacks","/attacks"],["Fines","/fines"],["Services","/services"],["Agent","/agent"],["Docs","/docs"],["About","/about"],["Pricing","/pricing"],["FAQ","/faq"],["Blog","/blog"],["Contact","/contact"]];
export function BaseNav({onCallback}){
 const [open,setOpen]=useState(false);
 return <header className="nav"><div className="wrap navin">
  <a className="logo" href="/" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="34" height="30" decoding="async" fetchPriority="high"/><span>VIGILA</span></a>
  <nav className="links" aria-label="Sectors">{SECTORS.map(([t,h])=><a key={h} href={h}>{t}</a>)}</nav>
  <div className="nav-cta"><LangToggle/>
   {onCallback?<button className="btn ghost small nav-callback" type="button" onClick={onCallback}>Free callback</button>:<a className="btn ghost small nav-callback" href="/contact">Free callback</a>}
   <a className="btn small nav-scan" href="/#scanner">Free scan</a>
   <button className="nav-menu-btn" type="button" aria-label="Menu" aria-expanded={open} onClick={()=>setOpen(v=>!v)}><span/><span/><span/></button>
  </div>
  {open&&<nav className="mobile-menu" aria-label="Mobile sectors">{SECTORS.map(([t,h])=><a key={h} href={h} onClick={()=>setOpen(false)}>{t}</a>)}</nav>}
 </div></header>;
}
export function BaseFooter(){
 return <footer><div className="wrap footer-in"><div className="footer-grid">
  <div className="footer-brand"><a className="logo logo-footer" href="/" aria-label="VIGILA home"><img className="mark" src="/vigila-logo.png" alt="" aria-hidden="true" width="42" height="37" decoding="async" loading="lazy"/><span>VIGILA</span></a><p>Cybersecurity and GDPR, in plain English. Free scan first.</p><p className="small">© 2026 VIGILA</p></div>
  <nav className="footer-col" aria-label="Sectors"><h4>Sectors</h4>{SECTORS.slice(0,6).map(([t,h])=><a key={h} href={h}>{t}</a>)}</nav>
  <nav className="footer-col" aria-label="Company"><h4>Company</h4>{SECTORS.slice(6).map(([t,h])=><a key={h} href={h}>{t}</a>)}<a href="/careers">Careers</a></nav>
  <nav className="footer-col" aria-label="Legal"><h4>Legal</h4><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="/cookies">Cookie</a><a href="/licenses">Licenses</a></nav>
 </div></div></footer>;
}
