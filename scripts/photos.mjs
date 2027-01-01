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

// Curated searches for real estate, luxury travel and lifestyle. First match wins.
// Only topics we can show a photo for; anything else falls through to the emirate search.
const KEYWORD_QUERIES = [
  [/luxury (car|cars|rental|rentals)|rolls-royce|supercar|rent-cars?/i, "luxury sports car"],
  [/yacht|superyacht/i, "luxury yacht"],
  [/luxury travel|travel awards?|luxury hotel|resort|hospitality|tourism|tourists?/i, "luxury resort travel"],
  [/mortgage|home loans?/i, "home keys mortgage"],
  [/rent(s|al|als)?|landlords?|tenants?|lease|ejari/i, "apartment interior"],
  [/villa|villas|townhouses?/i, "luxury villa pool"],
  [/marina|waterfront|beachfront|palm jumeirah/i, "dubai marina"],
  [/construction|contractors?|groundbreaking|breaks ground|crane/i, "construction crane"],
  [/office (space|tower|towers)|commercial space|grade a/i, "office tower"],
  [/investor|investment|yield|property prices?|sales? of/i, "real estate investment"],
  [/launch|unveil|residences?|towers?|skyscraper/i, "modern residential tower"],
];

// Search words for a story: a curated keyword from its headline first, then its emirate.
export function queriesFor(i) {
  const text = `${i.title || ""} ${i.summary || ""}`;
  const kw = KEYWORD_QUERIES.find(([re]) => re.test(text));
  const place = i.emirates?.[0];
  const cats = i.categories || [];
  const topic = cats.includes("Rentals") ? "apartment buildings"
    : cats.includes("Launches") ? "new residential tower" : "skyline";
  return [...(kw ? [kw[1]] : []), ...(place ? [`${place} ${topic}`] : [])];
}

// Some photographer fields hold several names or links; keep one readable name.
const cleanCreator = (c) => {
  const first = String(c || "").split(/\s+OR\s+|,\s*http/i)[0].replace(/https?:\/\/\S+/g, "").trim();
  return first && first.length < 60 ? first : "Openverse contributor";
};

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
    // Keep only photos whose title or tags mention a word from the search.
    .filter((r) => {
      const words = q.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
      const hay = `${r.title || ""} ${(r.tags || []).map((t) => t.name).join(" ")}`.toLowerCase();
      return words.some((w) => hay.includes(w));
    })
    .slice(0, 5)
    .map((r) => ({
      url: r.url,
      page: r.foreign_landing_url,
      creator: cleanCreator(r.creator),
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
