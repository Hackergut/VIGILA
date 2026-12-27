import fs from "node:fs";
export const storageConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.VIGILA_LOCAL_STATE);
async function loadKey(key,localSuffix){
  if(process.env.VIGILA_LOCAL_STATE){try{return JSON.parse(fs.readFileSync(process.env.VIGILA_LOCAL_STATE+localSuffix,"utf8"));}catch{return[];}}
  const{get}=await import("@vercel/blob");
  try{const r=await get(key,{access:"private"});if(!r?.stream)return[];return JSON.parse(await new Response(r.stream).text());}catch{return[];}
}
async function saveKey(key,localSuffix,rows){
  if(process.env.VIGILA_LOCAL_STATE){fs.writeFileSync(process.env.VIGILA_LOCAL_STATE+localSuffix,JSON.stringify(rows));return;}
  const{put}=await import("@vercel/blob");
  await put(key,JSON.stringify(rows),{access:"private",contentType:"application/json",addRandomSuffix:false,allowOverwrite:true});
}
function assertStorage(){if(!storageConfigured()){const e=new Error("Lead storage is not connected yet. Your request was NOT saved — please try again shortly.");e.code="STORAGE_NOT_CONNECTED";throw e;}}
export async function addLead(lead){
  assertStorage();const rows=await loadKey("vigila/leads.json","");
  const clickId=lead.attribution?.click_id;
  if(clickId){const existing=rows.find(r=>r.attribution?.click_id===clickId);if(existing)return{...existing,deduped:true};}
  const row={id:"VG-"+Math.random().toString(36).slice(2,8).toUpperCase(),createdAt:new Date().toISOString(),status:"lead",...lead};
  rows.push(row);await saveKey("vigila/leads.json","",rows);return row;
}
export async function updateLead(id,patch){
  const rows=await loadKey("vigila/leads.json","");const i=rows.findIndex(r=>r.id===id);if(i<0)return null;
  rows[i]={...rows[i],...patch,updatedAt:new Date().toISOString()};await saveKey("vigila/leads.json","",rows);return rows[i];
}
export async function addEvent(event){
  if(!storageConfigured())return null;
  const rows=await loadKey("vigila/events.json",".events");
  if(event.eventId&&rows.some(r=>r.eventId===event.eventId))return{deduped:true};
  const row={id:"EV-"+Math.random().toString(36).slice(2,10).toUpperCase(),createdAt:new Date().toISOString(),...event};
  rows.push(row);await saveKey("vigila/events.json",".events",rows.slice(-5000));return row;
}
export async function addRevenue(record){
  assertStorage();const rows=await loadKey("vigila/revenue.json",".revenue");
  if(record.webhookId&&rows.some(r=>r.webhookId===record.webhookId))return{deduped:true};
  const row={id:"RV-"+Math.random().toString(36).slice(2,10).toUpperCase(),createdAt:new Date().toISOString(),...record};
  rows.push(row);await saveKey("vigila/revenue.json",".revenue",rows);return row;
}
