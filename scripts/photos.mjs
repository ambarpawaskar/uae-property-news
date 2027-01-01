// Photos for stories that have no image of their own, from Openverse (openverse.org).
// Only openly licensed photos that allow commercial use are used, and each one is credited.
// Results are cached in data/photos.json, so each search runs once; failed searches are retried next run.
import { readFile, writeFile } from "node:fs/promises";

const API = "https://api.openverse.org/v1/images/";

export async function loadPhotoCache(file) {
  try { return JSON.parse(await readFile(file, "utf8")); } catch { return {}; }
}
export async function savePhotoCache(file, cache) {
  await writeFile(file, JSON.stringify(cache, null, 1));
}

// Generic stock-style searches that match what a story is about. First match wins.
const KEYWORD_QUERIES = [
  [/luxury (car|cars|rental|rentals|yacht|yachts)|rolls-royce|supercar|rent-cars?/i, "luxury car"],
  [/luxury travel|travel awards?|luxury hotel|hospitality|tourism|tourists?|visitors/i, "luxury travel"],
  [/mortgage|home loans?|lending|banks? loan/i, "home keys mortgage"],
  [/rent(s|al|als)?|landlords?|tenants?|lease|ejari/i, "modern apartment interior"],
  [/villa|villas|townhouses?/i, "luxury villa pool"],
  [/beach|waterfront|marina|island|palm jumeirah/i, "luxury waterfront"],
  [/construction|contractors?|contract|groundbreaking|breaks ground|crane/i, "construction site crane"],
  [/office|offices|commercial space|grade a/i, "modern office tower"],
  [/mall|retail|shopping/i, "shopping mall interior"],
  [/law|rules?|regulat|decree|DLD|RERA|government|ministry/i, "government building"],
  [/AI\b|artificial intelligence|cloud|technology|smart city|digital/i, "smart city technology"],
  [/investor|investment|yield|price|prices|sales?|market/i, "city skyline aerial"],
  [/launch|unveil|residences?|tower|towers|skyscraper/i, "modern residential tower"],
];

// Search words for a story, most specific first: a keyword from its headline, then its emirate.
export function queriesFor(i) {
  const text = `${i.title || ""} ${i.summary || ""}`;
  const kw = KEYWORD_QUERIES.find(([re]) => re.test(text));
  const place = i.emirates?.[0] || "UAE";
  const cats = i.categories || [];
  const topic = cats.includes("Rentals") ? "apartment buildings"
    : cats.includes("Launches") ? "new residential tower" : "skyline";
  return [...(kw ? [kw[1]] : []), `${place} ${topic}`];
}

const licenceLabel = (lic, ver) => {
  const l = (lic || "").toLowerCase();
  if (l === "cc0") return "CC0";
  if (l === "pdm") return "Public domain";
  return `CC ${l.toUpperCase()}${ver ? " " + ver : ""}`;
};

async function search(q) {
  const url = `${API}?q=${encodeURIComponent(q)}&license_type=commercial,modification&mature=false&page_size=8`;
  const headers = { "User-Agent": "UAEPropertyWire/1.0 (news site)" };
  let res = await fetch(url, { headers });
  if (res.status === 429) { await new Promise((r) => setTimeout(r, 20000)); res = await fetch(url, { headers }); }
  if (!res.ok) throw new Error(`Openverse ${res.status}`);
  const json = await res.json();
  return (json.results || [])
    .filter((r) => r.url && r.foreign_landing_url && (r.width || 0) >= 800 && (r.height || 0) >= 500)
    .slice(0, 5)
    .map((r) => ({
      url: r.url,
      page: r.foreign_landing_url,
      creator: r.creator || "Unknown photographer",
      license: licenceLabel(r.license, r.license_version),
    }));
}

// Candidate photos for one search. Returns [] on failure and does not cache the failure.
export async function photosFor(query, cache) {
  if (cache[query]) return cache[query];
  try {
    cache[query] = await search(query);
    await new Promise((r) => setTimeout(r, 1000)); // be polite to the API
    return cache[query];
  } catch (e) {
    console.warn(`  ✗ photos: ${query}: ${e.message}`);
    return [];
  }
}
