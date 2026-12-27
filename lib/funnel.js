const FIELDS=["utm_source","utm_medium","utm_campaign","utm_content","utm_term","click_id","site_id","camp_id","price","country","device","browser","format"];
export function cleanAttribution(input={}){const out={};for(const k of FIELDS){const v=String(input?.[k]||"").trim().slice(0,200);if(v)out[k]=v;}return out;}
export function isPushHouse(a={}){return a.utm_source==="pushhouse"||Boolean(a.camp_id);}
export async function firePushHousePostback(attribution,status="lead"){
  const clickId=attribution?.click_id;
  if(!clickId||!isPushHouse(attribution))return{status:"skipped",reason:"no_pushhouse_click_id"};
  const template=process.env.PUSH_HOUSE_POSTBACK_URL||"https://api.push.house/v1/postback?click_id={click_id}&status={status}&cost={cost}";
  const cost=process.env.PUSH_HOUSE_LEAD_COST||"0";
  const url=template.replaceAll("{click_id}",encodeURIComponent(clickId)).replaceAll("{status}",encodeURIComponent(status)).replaceAll("{cost}",encodeURIComponent(cost));
  for(let attempt=0;attempt<2;attempt++){
    try{const r=await fetch(url,{signal:AbortSignal.timeout(5000)});if(r.ok)return{status:"sent",http:r.status,at:new Date().toISOString()};}catch{}
  }
  return{status:"failed",at:new Date().toISOString()};
}
