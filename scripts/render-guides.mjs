// Guides: each Markdown file in guides/ becomes /guides/<file-name>.html, and /guides/ lists them all.
// Front matter (between --- lines) holds title, description, category and last_reviewed.
import { readdir, readFile } from "node:fs/promises";
import { basename } from "node:path";
import { SITE } from "../config.mjs";
import { esc, ad } from "./render.mjs";
import { magShell } from "./mag-shell.mjs";

const GUIDES_DIR = new URL("../guides/", import.meta.url);

const GUIDE_CSS = `.ad{display:flex;flex-direction:column;align-items:center;justify-content:center}
.ad-label{align-self:stretch;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);text-align:center;margin-bottom:4px}
.ad ins{width:100%}
.ad-ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;border:1px dashed var(--ink3);border-radius:4px;color:var(--ink3);font-size:12px;letter-spacing:.06em;text-transform:uppercase;background:repeating-linear-gradient(45deg,transparent 0 10px,var(--chip) 10px 20px)}
.ad-side{min-height:270px;margin-top:18px}
.ad-side .ad-ph{width:300px;height:250px;max-width:100%}
.ad-article{min-height:280px;margin:28px 0}
.ad-article .ad-ph{width:336px;height:280px;max-width:100%}

.guide table{width:100%;border-collapse:collapse;font-size:14.5px;background:var(--card)}
.guide th,.guide td{text-align:left;padding:10px 12px;border-bottom:1px solid var(--rule);vertical-align:top}
.guide th{font-weight:600;color:var(--ink2);background:#faf7f0}
.guide .table-wrap{overflow-x:auto;border:1px solid var(--rule);border-radius:12px;margin:8px 0 24px}
.guide .table-wrap table{margin:0}
.guide ul.check{list-style:none;padding-left:0}
.guide ul.check li::before{content:"\\2610  ";color:var(--accent)}
.guide ol,.guide ul{font:18px/1.7 Newsreader,Georgia,serif;margin:0 0 16px;padding-left:22px}
.guide h3{font:600 21px/1.25 Newsreader,Georgia,serif;margin:28px 0 10px}
.guide hr{border:0;border-top:1px solid var(--rule);margin:30px 0}
.guide b{font-weight:600}
.guide,.guide-hero,.guide-hero img{min-width:0;max-width:100%}
.guide-hero{margin:22px 0 26px}
.guide-hero img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:cover;border-radius:18px}
.guide-hero figcaption{font-size:12px;color:var(--ink2);margin-top:8px}
.gthumb{display:block}
.guide-video{position:relative;width:100%;aspect-ratio:16/9;margin:0 0 26px;border-radius:18px;overflow:hidden;background:#000}
.guide-video iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.gcard-img{display:block;width:100%;aspect-ratio:16/10;object-fit:cover;border-radius:12px;margin-bottom:6px}
`;

function parseFront(text) {
  const m = text.match(/^---\n([\s\S]*?)\n---\n?/);
  const meta = {};
  if (m) {
    for (const line of m[1].split("\n")) {
      const i = line.indexOf(":");
      if (i > 0) meta[line.slice(0, i).trim()] = line.slice(i + 1).trim();
    }
  }
  return { meta, body: m ? text.slice(m[0].length) : text };
}

// Escape first, then add the few inline styles we use.
const inline = (s) =>
  esc(s)
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, t, u) => `<a href="${u}" rel="noopener">${t}</a>`)
    .replace(/(^|[\s(])(https?:\/\/[^\s)<]+)/g, (_, p, u) => `${p}<a href="${u}" rel="noopener">${u}</a>`);

const BLOCK_START = /^(#{2,3} |\||- |\d+\. |---)/;

export function markdownToHtml(md) {
  const lines = md.split("\n");
  const out = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) { i++; continue; }
    if (/^##\s/.test(line)) { out.push(`<h2 class="sec">${inline(line.replace(/^##\s+/, ""))}</h2>`); i++; continue; }
    if (/^###\s/.test(line)) { out.push(`<h3>${inline(line.replace(/^###\s+/, ""))}</h3>`); i++; continue; }
    if (/^---+\s*$/.test(line.trim())) { out.push("<hr>"); i++; continue; }
    if (line.startsWith("|")) {
      const rows = [];
      while (i < lines.length && lines[i].startsWith("|")) { rows.push(lines[i]); i++; }
      const cells = (r) => r.trim().replace(/^\||\|$/g, "").split("|").map((c) => c.trim());
      const [head, , ...body] = rows;
      out.push(`<div class="table-wrap"><table><thead><tr>${cells(head).map((c) => `<th>${inline(c)}</th>`).join("")}</tr></thead><tbody>${body
        .map((r) => `<tr>${cells(r).map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
        .join("")}</tbody></table></div>`);
      continue;
    }
    if (/^- \[ \] /.test(line)) {
      const items = [];
      while (i < lines.length && /^- \[ \] /.test(lines[i])) { items.push(lines[i].replace(/^- \[ \] /, "")); i++; }
      out.push(`<ul class="check">${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^- /.test(line)) {
      const items = [];
      while (i < lines.length && /^- /.test(lines[i])) { items.push(lines[i].replace(/^- /, "")); i++; }
      out.push(`<ul>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ul>`);
      continue;
    }
    if (/^\d+\. /.test(line)) {
      const items = [];
      while (i < lines.length && /^\d+\. /.test(lines[i])) { items.push(lines[i].replace(/^\d+\. /, "")); i++; }
      out.push(`<ol>${items.map((t) => `<li>${inline(t)}</li>`).join("")}</ol>`);
      continue;
    }
    const para = [];
    while (i < lines.length && lines[i].trim() && !BLOCK_START.test(lines[i])) { para.push(lines[i].trim()); i++; }
    out.push(`<p>${inline(para.join(" "))}</p>`);
  }
  return out.join("\n");
}

async function loadGuides() {
  const files = (await readdir(GUIDES_DIR)).filter((f) => f.endsWith(".md")).sort();
  const guides = [];
  for (const f of files) {
    const { meta, body } = parseFront(await readFile(new URL(f, GUIDES_DIR), "utf8"));
    guides.push({ slug: basename(f, ".md"), meta, html: markdownToHtml(body) });
  }
  return guides;
}

// Long guides get an in-article ad slot before every third section (after the first three),
// capped at three, so readers pass an ad on phones where the sidebar sits below the text.
function withInArticleAds(html) {
  const parts = html.split('<h2 class="sec">');
  if (parts.length <= 4) return html;
  let out = parts[0];
  let slots = 0;
  for (let i = 1; i < parts.length; i++) {
    if (i % 3 === 0 && i < parts.length - 1 && slots < 3) {
      out += ad("inArticle", "ad-article", "In-article · 336×280");
      slots++;
    }
    out += '<h2 class="sec">' + parts[i];
  }
  return out;
}

function guidePage(g, others, updated) {
  const ytId = /^[A-Za-z0-9_-]{11}$/.test(g.meta.video || "") ? g.meta.video : "";
  const dateISO = g.meta.last_reviewed && !isNaN(new Date(g.meta.last_reviewed)) ? new Date(g.meta.last_reviewed).toISOString().slice(0, 10) : "";
  const title = g.meta.title || g.slug;
  const desc = g.meta.description || "";
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="../">Home</a> / <a href="./">Guides</a> / ${esc(g.meta.category || "Guide")}</div>
  <h1>${esc(title)}</h1>
  <p class="dek">${esc(desc)}</p>
  <div class="meta">Last reviewed ${esc(g.meta.last_reviewed || "")}</div>
</section>
<main class="wrap grid">
  <article class="guide body">
    <figure class="guide-hero"><img src="../assets/${esc(g.meta.image || "photo-01.jpg")}" alt="${esc(title)}: illustrative photo" width="1200" height="675"><figcaption>Illustrative image</figcaption></figure>
    ${ytId ? `<div class="guide-video"><iframe src="https://www.youtube-nocookie.com/embed/${ytId}" title="${esc(title)}: video" loading="lazy" allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe></div>` : ""}
    ${withInArticleAds(g.html)}
  </article>
  <aside>
    ${others.length ? `<h4>More guides</h4><ol class="ll">${others.map((o) => `<li><a href="${o.slug}.html">${esc(o.meta.title || o.slug)}</a><span>${esc(o.meta.category || "")}</span></li>`).join("")}</ol>` : ""}
    <a class="all" href="./">All guides →</a>
    ${ad("sidebar", "ad-side", "Sidebar · 300×250")}
  </aside>
</main>`;
  const root = SITE.url.replace(/\/?$/, "/");
  const pageUrl = `${root}guides/${g.slug}.html`;
  const modified = g.meta.last_reviewed ? new Date(g.meta.last_reviewed) : null;
  const jsonLd = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Article", headline: title, description: desc, image: root + "assets/" + (g.meta.image || "photo-01.jpg"),
        ...(modified && !isNaN(modified) ? { dateModified: modified.toISOString().slice(0, 10) } : {}),
        author: { "@type": "Organization", name: SITE.name, url: root }, publisher: { "@id": root + "#org" },
        mainEntityOfPage: pageUrl, articleSection: g.meta.category || "Guide", inLanguage: "en-GB" },
      { "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: root },
        { "@type": "ListItem", position: 2, name: "Guides", item: `${root}guides/` },
        { "@type": "ListItem", position: 3, name: title, item: pageUrl } ] },
      ...(ytId ? [{ "@type": "VideoObject", name: title, description: desc, thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg`,
        ...(dateISO ? { uploadDate: dateISO } : {}), embedUrl: `https://www.youtube-nocookie.com/embed/${ytId}`, contentUrl: `https://www.youtube.com/watch?v=${ytId}` }] : []),
    ] }).replace(/</g, "\\u003c")}</script>`;
  return magShell({
    title: `${title} | ${SITE.name}`,
    jsonLd,
    image: g.meta.image || "photo-01.jpg",
    description: desc,
    canonical: `${SITE.url.replace(/\/?$/, "/")}guides/${g.slug}.html`,
    base: "../",
    body,
    updated,
    ogType: "article",
    css: GUIDE_CSS,
  });
}

function indexPage(guides, updated) {
  const cards = guides
    .map((g) => `<article class="lcard"><a class="gthumb" href="${g.slug}.html" aria-label="${esc(g.meta.title || g.slug)}" tabindex="-1"><img class="gcard-img" src="../assets/${esc(g.meta.image || "photo-01.jpg")}" alt="" loading="lazy"></a><span class="kicker">${esc(g.meta.category || "Guide")}</span><h2><a href="${g.slug}.html">${esc(g.meta.title || g.slug)}</a></h2><p>${esc(g.meta.description || "")}</p><div class="when">Last reviewed ${esc(g.meta.last_reviewed || "")}</div></article>`)
    .join("");
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="../">Home</a> / Guides</div>
  <h1>Buying guides</h1>
  <p class="dek">Plain-English guides to buying, renting and owning property in the UAE, with figures checked against official sources.</p>
</section>
<main class="wrap">
  ${guides.length ? `<div class="lgrid">${cards}</div>` : `<div class="empty-state">Guides are on their way.</div>`}
</main>`;
  return magShell({
    title: `Buying Guides | ${SITE.name}`,
    description: "Plain-English UAE property buying guides, checked against official sources.",
    canonical: `${SITE.url.replace(/\/?$/, "/")}guides/`,
    base: "../",
    body,
    updated,
    active: "guides",
    css: GUIDE_CSS,
  });
}

// Returns [{ path, html }] for every guide and for the /guides/ index.
export async function guideHeroImages() {
  return (await loadGuides()).map((g) => g.meta.image || "photo-01.jpg");
}

export async function renderGuides(updated) {
  const guides = await loadGuides();
  // Each guide should have its own hero image. Warn on repeats so they are fixed in the guide's front matter.
  const seen = new Map();
  for (const g of guides) {
    const img = g.meta.image || "photo-01.jpg";
    if (seen.has(img)) console.warn(`⚠ Guides share the image ${img}: ${seen.get(img)} and ${g.slug}. Set a different image in front matter.`);
    else seen.set(img, g.slug);
  }
  const pages = guides.map((g) => ({
    path: `guides/${g.slug}.html`,
    html: guidePage(g, guides.filter((o) => o.slug !== g.slug).slice(0, 5), updated),
  }));
  pages.push({ path: "guides/index.html", html: indexPage(guides, updated) });
  return pages;
}
