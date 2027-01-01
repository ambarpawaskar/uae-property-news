// Emirate and topic pages: /emirates/<slug>.html and /topics/<slug>.html.
// Each lists the stories tagged with that emirate or topic, using the home page's cards.
import { SITE, EMIRATES, CATEGORIES } from "../config.mjs";
import { esc } from "./render.mjs";
import { cardHtml, makePhotoPool } from "./render-magazine.mjs";
import { magShell } from "./mag-shell.mjs";
import { slug } from "./mag-header.mjs";

const LIMIT = 60;

function sectionPage({ kind, name, items, updated }) {
  const label = kind === "emirates" ? "Emirates" : "Topics";
  const stories = items.slice(0, LIMIT);
  const n = items.length;
  const what = kind === "emirates" ? `in ${name}` : `on ${name.toLowerCase()}`;
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="../">Home</a> / ${label} / ${esc(name)}</div>
  <h1>${esc(name)} property news</h1>
  <p class="dek">UAE property headlines ${esc(what)}, gathered hourly from publishers. Each story links to its original article.</p>
  <div class="meta">${n} ${n === 1 ? "story" : "stories"} · updated hourly</div>
</section>
<main class="wrap">
  ${stories.length
    ? `<div class="cards" style="margin:24px 0 50px">${(() => { const pool = makePhotoPool("../"); return stories.map((i, k) => cardHtml(i, k, "../", pool)).join(""); })()}</div>`
    : `<div class="empty-state">No ${esc(name)} stories yet. This page fills in automatically as new reports arrive.</div>`}
</main>`;
  return magShell({
    title: `${name} Property News | ${SITE.name}`,
    description: `The latest UAE property news ${what}, updated hourly with links to the original reports.`,
    canonical: SITE.url.replace(/\/?$/, "/") + `${kind}/${slug(name)}.html`,
    base: "../",
    body,
    updated,
    noindex: n === 0,
    ogType: "website",
  });
}

// Returns [{ path, html, count }] for every emirate and topic in config.mjs.
export function renderSectionPages(items, updated) {
  const emirates = EMIRATES.map(([name]) => ({ kind: "emirates", name, items: items.filter((i) => i.emirates?.includes(name)) }));
  const topics = CATEGORIES.map(([name]) => ({ kind: "topics", name, items: items.filter((i) => i.categories?.includes(name)) }));
  return [...emirates, ...topics].map((s) => ({
    path: `${s.kind}/${slug(s.name)}.html`,
    count: s.items.length,
    html: sectionPage({ ...s, updated }),
  }));
}
