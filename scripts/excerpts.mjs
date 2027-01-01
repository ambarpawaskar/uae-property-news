// Short, attributed excerpts for stories whose feed gives no usable text.
// Google News links encode the publisher's address; we decode it, then read the page's own
// share description (og:description). Excerpts are cached, capped per build, and always shown
// with a "Read full story at <source>" link, so the reader goes to the publisher for the rest.
import { readFile, writeFile } from "node:fs/promises";

const RETRY_MS = 3 * 864e5; // retry a failed lookup after three days
const MAX_PER_BUILD = 60;
const TIMEOUT_MS = 8000;
const UA = "Mozilla/5.0 (compatible; UAEPropertyWireBot/1.0; +https://uaepropertywire.com/)";

export async function loadExcerpts(file) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return {}; }
}
export async function saveExcerpts(file, cache) {
  await writeFile(file, JSON.stringify(cache, null, 1));
}

// Google News article ids are URL-safe base64 of a protobuf that contains the publisher URL.
export function publisherUrl(link = "") {
  const m = link.match(/news\.google\.com\/(?:rss\/)?articles\/([A-Za-z0-9_-]+)/);
  if (!m) return /^https?:\/\//.test(link) && !/news\.google\.com/.test(link) ? link : "";
  try {
    const bytes = Buffer.from(m[1].replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1");
    const hit = bytes.match(/https?:\/\/[^\x00-\x20"'<>\x7f-\xff]+/);
    return hit ? hit[0] : "";
  } catch { return ""; }
}

const decode = (s) => s
  .replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'")
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n));

export function extractDescription(html) {
  const tags = html.match(/<meta\s[^>]*>/gi) || [];
  for (const t of tags) {
    if (!/(property|name)\s*=\s*["'](og:description|twitter:description|description)["']/i.test(t)) continue;
    const c = t.match(/content\s*=\s*"([^"]*)"/i) || t.match(/content\s*=\s*'([^']*)'/i);
    if (c && c[1].trim()) return decode(c[1]).replace(/\s+/g, " ").trim();
  }
  return "";
}

export async function fetchExcerpt(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(url, { headers: { "user-agent": UA, accept: "text/html" }, redirect: "follow", signal: ctrl.signal });
    if (!res.ok) return "";
    const html = (await res.text()).slice(0, 200000);
    let text = extractDescription(html);
    if (text.length > 260) text = text.slice(0, 257).replace(/\s+\S*$/, "") + "…";
    return text.length >= 40 ? text : "";
  } catch { return ""; } finally { clearTimeout(timer); }
}

// Fills item.summary where the feed gave none. Returns the number of new lookups made.
export async function fillExcerpts(items, cache) {
  let fetched = 0;
  const now = Date.now();
  const todo = items.filter((i) => !i.summary).slice(0, 400);
  for (const i of todo) {
    const c = cache[i.id];
    if (c && (c.text || now - c.at < RETRY_MS)) { if (c.text) i.summary = c.text; continue; }
    const url = publisherUrl(i.link);
    if (!url) { cache[i.id] = { text: "", at: now, url: null }; continue; }
    if (fetched >= MAX_PER_BUILD) continue;
    fetched++;
    const text = await fetchExcerpt(url);
    cache[i.id] = { text, at: now, url };
    if (text) i.summary = text;
  }
  return fetched;
}
