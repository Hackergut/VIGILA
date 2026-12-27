"use client";
import {useEffect} from "react";
export default function Decryptor(){
 useEffect(()=>{
  if(window.location.pathname==="/")return; // Space home has its own DecryptText
  if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const glyphs="!<>-_\\/[]{}=+*^?#01";
  const run=el=>{
   if(el.dataset.decrypted||el.children.length)return; el.dataset.decrypted="1";
   const final=el.textContent; let frame=0; const total=Math.max(10,Math.min(20,final.length));
   const iv=setInterval(()=>{frame++;const done=Math.floor(final.length*frame/total);
    el.textContent=final.split("").map((c,i)=>i<done||c===" "||/[.,:;!?€%/-]/.test(c)?c:glyphs[Math.floor(Math.random()*glyphs.length)]).join("");
    if(frame>=total){el.textContent=final;clearInterval(iv);}},16);
  };
  const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){run(e.target);io.unobserve(e.target);}}),{threshold:.08});
  const scan=()=>document.querySelectorAll("h2,.eyebrow,.tag,.fine-big,.score-num").forEach(el=>io.observe(el));
  scan(); const mo=new MutationObserver(scan); mo.observe(document.body,{childList:true,subtree:true});
  return()=>{io.disconnect();mo.disconnect();};
 },[]);
 return null;
}
