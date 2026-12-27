import fs from "node:fs";
import crypto from "node:crypto";

const PREFIX = "vigila/leads/";

export const storageConfigured = () =>
  Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.VIGILA_LOCAL_STATE);

function newId() {
  // Random, unguessable, collision-resistant id for the lead record.
  return "VG-" + crypto.randomUUID().replace(/-/g, "").slice(0, 8).toUpperCase();
}

export async function addLead(lead) {
  if (!storageConfigured()) {
    const e = new Error(
      "Lead storage is not connected yet. Your request was NOT saved — please try again shortly."
    );
    e.code = "STORAGE_NOT_CONNECTED";
    throw e;
  }

  const id = newId();
  const row = { id, createdAt: new Date().toISOString(), ...lead };
  const body = JSON.stringify(row);

  // Local dev / CI fallback: append-only JSON-lines log. No read-modify-write,
  // so a single instance can never clobber its own writes.
  if (process.env.VIGILA_LOCAL_STATE) {
    try {
      fs.appendFileSync(process.env.VIGILA_LOCAL_STATE, body + "\n");
      return row;
    } catch (e) {
      e.code = "STORAGE_WRITE_FAILED";
      throw e;
    }
  }

  // Production: one private blob per lead. Concurrent requests write distinct
  // keys, so they can never overwrite each other. The previous implementation
  // rewrote a single shared file and silently dropped leads under concurrent
  // (serverless) load.
  const { put } = await import("@vercel/blob");
  await put(PREFIX + id + ".json", body, {
    access: "private",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: false,
  });
  return row;
}
