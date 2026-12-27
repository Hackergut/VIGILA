import { NextResponse } from "next/server";
export const runtime = "nodejs";
export const maxDuration = 30;

/* Live threat news for the cloned Space home blog.
 * Same sources, shape and ranking as the Space getNews action
 * (CISA, NCSC, The Hacker News, BleepingComputer, Krebs,
 * SecurityWeek, Cointelegraph incl. Bitcoin tag, Decrypt — public
 * RSS). Summaries are the feeds' own short excerpts, cleaned and
 * truncated; the Space additionally rewrote them with inference,
 * which this route does not fake. In-memory cache per instance:
 * 2h TTL, manual refresh throttled to 10min, stale snapshot served
 * labelled stale, honest empty state when nothing answers. */

const NEWS_TTL_MS = 2 * 60 * 60 * 1000;
const NEWS_FORCE_MIN_MS = 10 * 60 * 1000;

const NEWS_FEEDS = [
  { source: "CISA", url: "https://www.cisa.gov/cybersecurity-advisories/all.xml", category: "official", hosts: ["cisa.gov"] },
  { source: "NCSC", url: "https://www.ncsc.gov.uk/api/1/services/v1/report-rss-feed.xml", category: "official", hosts: ["ncsc.gov.uk"] },
  { source: "The Hacker News", url: "https://feeds.feedburner.com/TheHackersNews", category: "hacker", hosts: ["thehackernews.com"] },
  { source: "BleepingComputer", url: "https://www.bleepingcomputer.com/feed/", category: "hacker", hosts: ["bleepingcomputer.com"] },
  { source: "Krebs on Security", url: "https://krebsonsecurity.com/feed/", category: "hacker", hosts: ["krebsonsecurity.com"] },
  { source: "SecurityWeek", url: "https://www.securityweek.com/feed/", category: "hacker", hosts: ["securityweek.com"] },
  { source: "Cointelegraph", url: "https://cointelegraph.com/rss", category: "crypto", hosts: ["cointelegraph.com"] },
  { source: "Cointelegraph · Bitcoin", url: "https://cointelegraph.com/rss/tag/bitcoin", category: "crypto", hosts: ["cointelegraph.com"] },
  { source: "Decrypt", url: "https://decrypt.co/feed", category: "crypto", hosts: ["decrypt.co"] },
];

const CRYPTO_RELEVANT = /hack|breach|exploit|phishing|scam|wallet|stolen|theft|ransom|vulnerab|malware|security|attack|drainer|fraud|sanction|regulat|bitcoin|ethereum|stablecoin|crypto|token|exchange/i;

function decodeEntities(s) {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&nbsp;/g, " ")
    .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
}
function cleanText(s, max) {
  const text = decodeEntities(decodeEntities(s).replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ").trim();
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}
function feedTag(block, tag) {
  const m = new RegExp(`<${tag}(?:\\s[^>]*)?>([\\s\\S]*?)</${tag}>`, "i").exec(block);
  return m?.[1] ?? "";
}

async function fetchFeed(feed) {
  try {
    const res = await fetch(feed.url, {
      signal: AbortSignal.timeout(9000),
      headers: {
        "user-agent": "VigilaNewsReader/1.0 (+public RSS headlines)",
        accept: "application/rss+xml, application/xml, text/xml",
      },
    });
    if (!res.ok) return [];
    const xml = (await res.text()).slice(0, 900_000);
    const blocks = xml.split(/<item[\s>]/i).slice(1, 25);
    const items = [];
    for (const block of blocks) {
      const title = cleanText(feedTag(block, "title"), 180);
      const link = decodeEntities(feedTag(block, "link")).trim();
      const dateRaw = feedTag(block, "pubDate") || feedTag(block, "dc:date") || feedTag(block, "date");
      const published = new Date(decodeEntities(dateRaw).trim());
      if (!title || !link || Number.isNaN(published.getTime())) continue;
      let url;
      try { url = new URL(link); } catch { continue; }
      if (url.protocol !== "https:") continue;
      const host = url.hostname.toLowerCase().replace(/^www\./, "");
      if (!feed.hosts.some(h => host === h || host.endsWith(`.${h}`))) continue;
      const excerpt = cleanText(feedTag(block, "description"), 300);
      if (feed.category === "crypto" && !CRYPTO_RELEVANT.test(`${title} ${excerpt}`)) continue;
      items.push({
        id: url.toString(),
        title,
        summary: excerpt,
        source: feed.source,
        category: feed.category,
        publishedAt: published.toISOString(),
        url: url.toString(),
      });
    }
    return items;
  } catch {
    return [];
  }
}

async function refreshNews() {
  const perFeed = await Promise.all(NEWS_FEEDS.map(fetchFeed));
  const seen = new Set();
  const all = [];
  for (const items of perFeed) {
    let taken = 0;
    for (const item of items) {
      const key = item.title.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
      if (seen.has(item.url) || seen.has(key)) continue;
      seen.add(item.url); seen.add(key);
      all.push(item);
      if (++taken >= 5) break;
    }
  }
  if (all.length === 0) return null;
  all.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const picked = [];
  const take = item => { if (!picked.includes(item)) picked.push(item); };
  for (const cat of ["crypto", "official"]) {
    all.filter(i => i.category === cat).slice(0, 4).forEach(take);
  }
  for (const item of all) {
    if (picked.length >= 18) break;
    take(item);
  }
  picked.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  return {
    fetchedAt: new Date().toISOString(),
    items: picked,
    sources: [...new Set(picked.map(i => i.source))],
  };
}

let cache = null; // { fetchedAt, items, sources } per server instance

async function getNews(refresh) {
  const age = cache ? Date.now() - new Date(cache.fetchedAt).getTime() : Number.POSITIVE_INFINITY;
  const due = age > NEWS_TTL_MS || (refresh && age > NEWS_FORCE_MIN_MS);
  if (due) {
    const fresh = await refreshNews().catch(() => null);
    if (fresh) {
      cache = fresh;
      return { ok: true, stale: false, fetchedAt: fresh.fetchedAt, sources: fresh.sources, items: fresh.items };
    }
  }
  if (cache && cache.items.length > 0) {
    return { ok: true, stale: age > NEWS_TTL_MS, fetchedAt: cache.fetchedAt, sources: cache.sources, items: cache.items };
  }
  return { ok: false, stale: false, fetchedAt: null, sources: [], items: [] };
}

export async function POST(req) {
  const body = await req.json().catch(() => ({}));
  return NextResponse.json(await getNews(Boolean(body.refresh)));
}

export async function GET() {
  return NextResponse.json(await getNews(false));
}
