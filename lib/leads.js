import fs from "node:fs";
const KEY = "vigila/leads.json";
export const storageConfigured = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.VIGILA_LOCAL_STATE);
async function load() {
  if (process.env.VIGILA_LOCAL_STATE) { try { return JSON.parse(fs.readFileSync(process.env.VIGILA_LOCAL_STATE,"utf8")); } catch { return []; } }
  const { get } = await import("@vercel/blob");
  try { const r = await get(KEY,{access:"private"}); if(!r?.stream) return []; return JSON.parse(await new Response(r.stream).text()); } catch { return []; }
}
async function save(rows) {
  if (process.env.VIGILA_LOCAL_STATE) { fs.writeFileSync(process.env.VIGILA_LOCAL_STATE, JSON.stringify(rows)); return; }
  const { put } = await import("@vercel/blob");
  await put(KEY, JSON.stringify(rows), { access:"private", contentType:"application/json", addRandomSuffix:false, allowOverwrite:true });
}
export async function addLead(lead) {
  if (!storageConfigured()) { const e = new Error("Lead storage is not connected yet. Your request was NOT saved — please try again shortly."); e.code="STORAGE_NOT_CONNECTED"; throw e; }
  const rows = await load();
  const row = { id: "VG-" + Math.random().toString(36).slice(2,8).toUpperCase(), createdAt: new Date().toISOString(), ...lead };
  rows.push(row); await save(rows); return row;
}
