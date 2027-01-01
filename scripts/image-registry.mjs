// One registry for every photo shown on the site in a build, so no image appears twice.
// A story's own image may repeat for that same story (home page, section page, archive),
// but an image belongs to one story or page only. Stock and guide photos are exclusive.
const used = new Map(); // url -> owner (a story link, or "" for exclusive use)

export function resetImages() { used.clear(); }

// owner: a story link for story-owned images; omit it for exclusive images (stock, guide heroes).
export function claimImage(url, owner) {
  if (!url) return false;
  if (!used.has(url)) { used.set(url, owner ?? ""); return true; }
  return owner !== undefined && used.get(url) === owner;
}
