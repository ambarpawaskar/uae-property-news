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

// Search words for a story: its emirate plus a topic word.
export function queryFor(i) {
  const place = i.emirates?.[0] || "UAE";
  const cats = i.categories || [];
  const topic = cats.includes("Rentals") ? "apartment buildings"
    : cats.includes("Launches") ? "new residential tower" : "skyline";
  return `${place} ${topic}`;
}

const licenceLabel = (lic, ver) => {
  const l = (lic || "").toLowerCase();
  if (l === "cc0") return "CC0";
  if (l === "pdm") return "Public domain";
  return `CC ${l.toUpperCase()}${ver ? " " + ver : ""}`;
};

async function search(q) {
  const url = `${API}?q=${encodeURIComponent(q)}&license_type=commercial,modification&mature=false&page_size=8`;
  const res = await fetch(url, { headers: { "User-Agent": "UAEPropertyWire/1.0 (news site)" } });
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
