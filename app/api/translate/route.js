import { NextResponse } from "next/server";
import { DE as DE1 } from "@/lib/de-dict";
import { DE as DE2 } from "@/lib/de-dict2";
import { DE as DE4 } from "@/lib/de-dict4";
import { DE as DE5 } from "@/lib/de-dict5";
export const runtime = "nodejs";

/* EN -> DE for the cloned Space home, same shape as the Space
 * translateTexts action. The Space translated misses with inference
 * and cached them; here only real dictionary hits from the existing
 * Vercel DE dictionaries are returned and everything else comes
 * back unchanged (the Space client dictionary already covers core
 * copy instantly; untranslated strings stay English, never faked).
 * Personal/dynamic text (emails, URLs, domains) is never translated. */

const DE = { ...DE1, ...DE2, ...DE4, ...DE5 };

const personal = t =>
  t.includes("@") ||
  /https?:\/\//i.test(t) ||
  /\b[\w-]+\.(com|de|net|org|io|eu|it|co|app|dev|online|fun|info|biz|me|at|ch|fr|es|nl|be|pl|uk)\b/i.test(t);

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  const texts = Array.isArray(body.texts)
    ? body.texts.slice(0, 60).map(t => String(t ?? "").slice(0, 1200))
    : [];
  const translations = texts.map(t => {
    if (!t || personal(t)) return t;
    return DE[t] ?? DE[t.trim()] ?? t;
  });
  return NextResponse.json({ translations });
}
