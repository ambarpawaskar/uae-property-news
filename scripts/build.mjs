// Fetch feeds → normalise → filter → tag → dedupe → merge archive → render site.
// Zero dependencies. Requires Node 20+.
import { renderArchive } from "./render-archive.mjs";
import { loadPhotoCache, savePhotoCache, photosFor, queriesFor } from "./photos.mjs";
import { readFile, writeFile, mkdir, rm, readdir } from "node:fs/promises";
import { createHash } from "node:crypto";
import { join } from "node:path";
import { SITE, ADS, LAUNCHES, FEEDS, PROPERTY_RE, UAE_RE, EXCLUDE_RE, EMIRATES, CATEGORIES } from "../config.mjs";
import { renderPage, renderRss, adsLive } from "./render.mjs";
import { renderMagazine } from "./render-magazine.mjs";
import { updateLaunches } from "./launches.mjs";
import { renderLaunchIndex, renderProject, relatedTo, isIndexable } from "./render-launches.mjs";
import { renderInfoPages } from "./render-info.mjs";
import { renderSectionPages } from "./render-sections.mjs";
import { renderGuides, guideHeroImages } from "./render-guides.mjs";
import { resetImages, claimImage } from "./image-registry.mjs";
import { loadExcerpts, saveExcerpts, fillExcerpts } from "./excerpts.mjs";

const ROOT = join(import.meta.dirname, "..");
const DATA_FILE = join(ROOT, "data", "news.json");
const OUT_DIR = join(ROOT, "public");

import { decode, uncdata, clean } from "./text.mjs";

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i"));
  return m ? m[1] : "";
};
const attr = (xml, re) => (xml.match(re) || [])[1] || "";

function parseFeed(xml) {
  const blocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [];
  return blocks.map((b) => {
    const rawDesc = uncdata(tag(b, "description") || tag(b, "summary") || tag(b, "content:encoded") || tag(b, "content"));
    const link = clean(tag(b, "link")) || attr(b, /<link[^>]*href="([^"]+)"/i);
    const image =
      attr(b, /<media:content[^>]*url="([^"]+)"[^>]*(?:medium="image"|type="image)/i) ||
      attr(b, /<media:thumbnail[^>]*url="([^"]+)"/i) ||
      attr(b, /<enclosure[^>]*url="([^"]+)"[^>]*type="image/i) ||
      attr(b, /<media:content[^>]*url="([^"]+\.(?:jpe?g|png|webp)[^"]*)"/i) ||
      attr(decode(rawDesc), /<img[^>]*src="([^"]+)"/i);
    return {
      title: clean(tag(b, "title")),
      link: decode(link),
      date: clean(tag(b, "pubDate") || tag(b, "published") || tag(b, "updated") || tag(b, "dc:date")),
      summary: clean(rawDesc),
      source: clean(tag(b, "source")),
      image: decode(image),
    };
  });
}

// ── Fetch ─────────────────────────────────────────────────────
async function fetchFeed(feed) {
  try {
    const res = await fetch(feed.url, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; UAEPropertyWire/1.0; RSS reader)", Accept: "application/rss+xml, application/xml, text/xml, */*" },
      signal: AbortSignal.timeout(20000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const items = parseFeed(await res.text());
    console.log(`  ✓ ${feed.name.padEnd(18)} ${String(items.length).padStart(3)} items`);
    return items.map((i) => ({ ...i, feed }));
  } catch (e) {
    console.warn(`  ✗ ${feed.name.padEnd(18)} ${e.message}  (${feed.url.slice(0, 70)})`);
    return [];
  }
}

// ── Normalise / filter / tag ──────────────────────────────────
const keyOf = (title) => title.toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 70);
const idOf = (key) => createHash("sha1").update(key).digest("hex").slice(0, 12);

function normalise(raw, cutoff) {
  if (!raw.title || !raw.link) return null;
  const date = new Date(raw.date);
  if (isNaN(date) || date < cutoff || date > Date.now() + 36e5) return null;

  let title = raw.title;
  let source = raw.feed.name;
  if (raw.feed.type === "search") {
    // Google News titles look like "Headline - Publisher"
    source = raw.source || source;
    const suffix = ` - ${source}`;
    if (title.endsWith(suffix)) title = title.slice(0, -suffix.length);
  }

  let summary = raw.summary;
  if (raw.feed.type === "search" || keyOf(summary).startsWith(keyOf(title).slice(0, 40))) summary = "";
  if (summary.length > 260) summary = summary.slice(0, 257).replace(/\s+\S*$/, "") + "…";

  const text = `${title} ${summary}`;
  if (!UAE_RE.test(text) || EXCLUDE_RE.test(title)) return null;
  if (raw.feed.type !== "direct" && !PROPERTY_RE.test(text)) return null;

  const key = keyOf(title);
  return {
    id: idOf(key),
    key,
    title,
    link: raw.link,
    source,
    date: date.toISOString(),
    summary,
    image: raw.image || "",
    emirates: EMIRATES.filter(([, re]) => re.test(text)).map(([n]) => n),
    categories: CATEGORIES.filter(([, re]) => re.test(text)).map(([n]) => n).slice(0, 3),
    direct: raw.feed.type !== "search",
  };
}

// ── Main ──────────────────────────────────────────────────────
const started = Date.now();
const cutoff = new Date(Date.now() - SITE.keepDays * 864e5);
console.log(`Fetching ${FEEDS.length} feeds…`);
const [raw, launchRaw] = await Promise.all([
  Promise.all(FEEDS.map(fetchFeed)).then((r) => r.flat()),
  Promise.all(LAUNCHES.feeds.map(fetchFeed)).then((r) => r.flat()),
]);

let archive = [];
try { archive = JSON.parse(await readFile(DATA_FILE, "utf8")).items || []; } catch {}

const byKey = new Map();
const add = (item, firstSeen) => {
  const prev = byKey.get(item.key);
  // Prefer a direct publisher link over a Google News redirect; keep earliest firstSeen.
  if (!prev || (!prev.direct && item.direct)) {
    byKey.set(item.key, { ...item, firstSeen: prev?.firstSeen || firstSeen || item.firstSeen || new Date().toISOString() });
  }
};
for (const a of archive) {
  // Re-check saved stories so filter improvements also clean up the archive (The National feed is property-only).
  const keep = new Date(a.date) >= cutoff && !EXCLUDE_RE.test(a.title) && (a.source === "The National" || PROPERTY_RE.test(`${a.title} ${a.summary}`));
  if (keep) add(a, a.firstSeen);
}
const before = byKey.size;
for (const r of raw) { const n = normalise(r, cutoff); if (n) add(n); }

// The same article can arrive under two ids; keep the first (newest) copy only.
const dedupeByLink = (list) => { const seen = new Set(); return list.filter((i) => (seen.has(i.link) ? false : (seen.add(i.link), true))); };
const items = dedupeByLink([...byKey.values()].sort((a, b) => b.date.localeCompare(a.date)))
  .slice(0, SITE.maxItems);

// Short excerpts for stories whose feed gave no text (cached; capped per build).
const EXCERPT_FILE = join(ROOT, "data", "excerpts.json");
const excerptCache = await loadExcerpts(EXCERPT_FILE);
const newExcerpts = await fillExcerpts(items, excerptCache);
await saveExcerpts(EXCERPT_FILE, excerptCache);
console.log(`  excerpts: ${newExcerpts} new lookups, ${items.filter((i) => i.summary).length} stories with text`);

// One photo per story or page across the whole site. Guide heroes are reserved first so that
// no news or section card can reuse them.
resetImages();
for (const img of await guideHeroImages()) claimImage("assets/" + img);

const updated = new Date().toISOString();
await mkdir(join(ROOT, "data"), { recursive: true });
await mkdir(OUT_DIR, { recursive: true });
await writeFile(DATA_FILE, JSON.stringify({ updated, items }, null, 1));
// Photos for recent stories with no image of their own (cached; not saved into the archive file).
const PHOTO_FILE = join(ROOT, "data", "photos.json");
const photoCache = await loadPhotoCache(PHOTO_FILE);
for (const i of items.slice(0, 120)) {
  if (i.image) continue;
  i.photos = [];
  for (const q of queriesFor(i)) i.photos.push(...(await photosFor(q, photoCache)));
}
await savePhotoCache(PHOTO_FILE, photoCache);
// New Launches: launch-search results plus launch stories already in the news stream.
const launchItems = launchRaw.map((r) => normalise(r, new Date(Date.now() - 30 * 864e5))).filter(Boolean);
const launches = await updateLaunches(join(ROOT, "data", "launches.json"), [...launchItems, ...items]);
await rm(join(OUT_DIR, "launches"), { recursive: true, force: true }); // no stale project pages
await mkdir(join(OUT_DIR, "launches"), { recursive: true });
await writeFile(join(OUT_DIR, "launches", "index.html"), renderLaunchIndex(launches, updated));
for (const l of launches) await writeFile(join(OUT_DIR, "launches", `${l.slug}.html`), renderProject(l, relatedTo(l, launches), updated));

await writeFile(join(OUT_DIR, "index.html"), SITE.layout === "magazine"
  ? renderMagazine(items.slice(0, SITE.renderItems), updated, launches)
  : renderPage(items.slice(0, SITE.renderItems), updated, SITE.theme, launches));

// Sitemap + robots so search engines find every project page.
const base = SITE.url.replace(/\/?$/, "/");
for (const [file, html] of Object.entries(renderInfoPages(updated))) await writeFile(join(OUT_DIR, file), html);
// Emirate and topic pages (every configured name gets one; empty ones are kept out of search).
const sections = renderSectionPages(items, updated);
for (const sec of sections) {
  await mkdir(join(OUT_DIR, sec.path, ".."), { recursive: true });
  await writeFile(join(OUT_DIR, sec.path), sec.html);
}
// Full archive: every story, newest first (linked from the home page and the menu).
await writeFile(join(OUT_DIR, "archive.html"), renderArchive(items.slice(0, SITE.renderItems), updated));
// Buying guides: guides/*.md -> /guides/<name>.html, plus the /guides/ index.
const guidePages = await renderGuides(updated);
await mkdir(join(OUT_DIR, "guides"), { recursive: true });
for (const g of guidePages) await writeFile(join(OUT_DIR, g.path), g.html);
// Only substantial pages go in the sitemap; thin launch pages are also marked noindex.
const urls = [[base, updated], [base + "archive.html", updated], [base + "launches/", updated], ...["about.html", "editorial-policy.html", "contact.html"].map((f) => [base + f, updated]), ...sections.filter((sec) => sec.count).map((sec) => [base + sec.path, updated]), ...guidePages.map((g) => [base + g.path, updated]), ...launches.filter(isIndexable).map((l) => [`${base}launches/${l.slug}.html`, l.article?.generatedAt || l.updated])];
await writeFile(join(OUT_DIR, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, d]) => `<url><loc>${u}</loc><lastmod>${d.slice(0, 10)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
await writeFile(join(OUT_DIR, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${base}sitemap.xml\n`);
await writeFile(join(OUT_DIR, "news.json"), JSON.stringify({ updated, items: items.slice(0, 200).map(({ key, direct, photos, ...i }) => i) }));
await writeFile(join(OUT_DIR, "feed.xml"), renderRss(items.slice(0, 50), updated));
// Static photos used by the layout (copied from assets/ into the site).
await mkdir(join(OUT_DIR, "assets"), { recursive: true });
for (const f of (await readdir(join(ROOT, "assets")))) await writeFile(join(OUT_DIR, "assets", f), await readFile(join(ROOT, "assets", f)));
if (adsLive()) await writeFile(join(OUT_DIR, "ads.txt"), `google.com, ${ADS.client.replace(/^ca-/, "")}, DIRECT, f08c47fec0942fa0\n`);
if (SITE.domain) await writeFile(join(OUT_DIR, "CNAME"), SITE.domain + "\n");

// `node scripts/build.mjs --previews` also writes one page per theme to previews/ (not deployed).
if (process.argv.includes("--previews")) {
  const { THEMES } = await import("./themes.mjs");
  const dir = join(ROOT, "previews");
  await mkdir(dir, { recursive: true });
  for (const name of Object.keys(THEMES)) {
    await writeFile(join(dir, `${name}.html`), renderPage(items.slice(0, SITE.renderItems), updated, name, launches));
  }
  console.log(`Theme previews written to previews/ (${Object.keys(THEMES).join(", ")})`);
}

console.log(`\n${raw.length} fetched → ${byKey.size - before} new stories · ${items.length} in archive · ${((Date.now() - started) / 1000).toFixed(1)}s`);

if (!SITE.contactEmail) console.warn("\n⚠ SITE.contactEmail is empty in config.mjs. Add one before applying to AdSense.");
