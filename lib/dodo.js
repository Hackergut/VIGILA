import crypto from "node:crypto";
export const DODO_PLANS={
  "audit-fix":{name:"VIGILA Full Audit & Fix",env:"DODO_PRODUCT_AUDIT_FIX",price:"from €2,490 one-time, excl. VAT"},
  shield:{name:"VIGILA Shield",env:"DODO_PRODUCT_SHIELD",price:"€490/month, excl. VAT"},
  guard:{name:"VIGILA Guard",env:"DODO_PRODUCT_GUARD",price:"€990/month, excl. VAT"},
  sentinel:{name:"VIGILA Sentinel",env:"DODO_PRODUCT_SENTINEL",price:"€1,990/month, excl. VAT"},
};
export function checkoutStatus(){const enabled=process.env.VIGILA_CHECKOUT_ENABLED==="1";const key=Boolean(process.env.DODO_PAYMENTS_API_KEY);const plans=Object.fromEntries(Object.entries(DODO_PLANS).map(([slug,p])=>[slug,{name:p.name,price:p.price,configured:Boolean(process.env[p.env])}]));return{enabled,keyConfigured:key,ready:enabled&&key&&Object.values(plans).some(p=>p.configured),plans};}
export async function createCheckout({plan,email,name,leadRef,domain,score,attribution}){
  const status=checkoutStatus();const p=DODO_PLANS[plan];
  if(!p){const e=new Error("Unknown plan.");e.status=400;throw e;}
  if(!status.enabled){const e=new Error("Checkout is not enabled yet. Book a free callback and we confirm scope and price first.");e.status=503;e.code="CHECKOUT_GATED";throw e;}
  const productId=process.env[p.env];
  if(!process.env.DODO_PAYMENTS_API_KEY||!productId){const e=new Error("Checkout product is not configured yet.");e.status=503;e.code="CHECKOUT_NOT_CONFIGURED";throw e;}
  const mode=process.env.DODO_ENVIRONMENT==="test"?"test":"live";
  const base=mode==="test"?"https://test.dodopayments.com":"https://live.dodopayments.com";
  const site=process.env.NEXT_PUBLIC_SITE_URL||"https://vigila-tols-verc.vercel.app";
  const body={product_cart:[{product_id:productId,quantity:1}],return_url:`${site}/checkout/success`,cancel_url:`${site}/pricing`,metadata:{project:"vigila",plan,lead_ref:leadRef||"",domain:domain||"",score:String(score??""),click_id:attribution?.click_id||"",utm_campaign:attribution?.utm_campaign||""}};
  if(email)body.customer={email,name:name||undefined};
  const r=await fetch(`${base}/checkouts`,{method:"POST",headers:{authorization:`Bearer ${process.env.DODO_PAYMENTS_API_KEY}`,"content-type":"application/json"},body:JSON.stringify(body),signal:AbortSignal.timeout(15000)});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){const e=new Error("Dodo checkout could not be created.");e.status=502;e.detail=d?.message||d?.error||r.status;throw e;}
  return{sessionId:d.session_id||d.id||null,checkoutUrl:d.checkout_url||d.url||null,mode};
}
export function verifyDodoWebhook(rawBody,headers){
  const secret=process.env.DODO_PAYMENTS_WEBHOOK_KEY||process.env.DODO_WEBHOOK_SECRET;
  if(!secret)return{ok:false,reason:"webhook_secret_missing"};
  const id=headers.get("webhook-id"),ts=headers.get("webhook-timestamp"),sig=headers.get("webhook-signature");
  if(!id||!ts||!sig)return{ok:false,reason:"missing_headers"};
  if(Math.abs(Date.now()/1000-Number(ts))>300)return{ok:false,reason:"stale_timestamp"};
  const key=Buffer.from(secret.replace(/^whsec_/,""),"base64");
  const expected=crypto.createHmac("sha256",key).update(`${id}.${ts}.${rawBody}`).digest("base64");
  const ok=sig.split(" ").some(part=>{const v=part.replace(/^v1,/,"");try{return crypto.timingSafeEqual(Buffer.from(v),Buffer.from(expected));}catch{return false;}});
  return{ok,id,reason:ok?"":"bad_signature"};
}
