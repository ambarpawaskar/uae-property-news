// Shared masthead for every page: logo, quick links, and a Menu button whose panel lists
// the sections (New launches, emirates, topics, About pages). The menu is a <details> element,
// so it opens without JavaScript.
import { SITE, EMIRATES, CATEGORIES } from "../config.mjs";
import { esc } from "./render.mjs";

export const slug = (name) =>
  name.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export const HEADER_CSS = `
.mast-row{flex-wrap:nowrap;align-items:center}
.brandbox{min-width:0}
.mast-row .nav{margin-left:auto;margin-right:10px}
.menu{position:relative;flex:none}
.menu summary{list-style:none;cursor:pointer;font:600 13px Inter,sans-serif;padding:9px 16px;border-radius:99px;background:var(--ink);color:#fff;display:inline-flex;align-items:center;gap:8px;user-select:none}
.menu summary::-webkit-details-marker{display:none}
.menu summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.menu[open] summary{background:var(--accent)}
.menu .panel{position:absolute;right:0;top:calc(100% + 10px);width:min(380px,calc(100vw - 32px));background:var(--card);border:1px solid var(--rule);border-radius:18px;padding:6px 20px 12px;box-shadow:0 24px 48px rgba(0,0,0,.18);z-index:60;max-height:80vh;overflow:auto}
.menu .grp{padding:14px 0;border-top:1px solid var(--rule)}
.menu .grp:first-child{border-top:0}
.menu .grp h4{display:flex;align-items:center;gap:10px;margin:0 0 10px;font:700 11px Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:var(--accent)}
.menu .grp h4::after{content:"";flex:1;height:1px;background:var(--rule)}
.menu .row{display:flex;flex-direction:column;gap:2px;padding:10px 12px;margin:0 -12px;border-radius:12px;color:var(--ink)}
.menu .row b{font:600 15px Inter,sans-serif}
.menu .row span{font:400 12.5px Inter,sans-serif;color:var(--ink2)}
.menu .row:hover{background:#f6f1e6}
.menu .row.hot-link b{color:#c2410c}
.menu .pills{display:flex;flex-wrap:wrap;gap:8px}
.menu .pills a{display:inline-block;padding:8px 13px;border:1px solid var(--rule);border-radius:99px;background:#fff;font:500 13.5px Inter,sans-serif;color:var(--ink)}
.menu .pills a:hover,.menu .pills a[aria-current]{background:var(--ink);border-color:var(--ink);color:#fff}
.menu .links{display:grid;grid-template-columns:1fr 1fr;gap:4px 14px}
.menu .links a{padding:6px 0;font:500 13.5px Inter,sans-serif;color:var(--ink2)}
.menu .links a:hover{color:var(--accent)}
.menu .about .links{grid-template-columns:1fr 1fr}
@media (max-width:760px){.mast-row .nav{display:none}}
@media (max-width:600px){.tagline{display:none}.brand.logo img{height:56px}.menu summary{padding:8px 14px}.menu .links{grid-template-columns:1fr}}
`;

export function magHeader({ base = "", active = "" }) {
  const cur = (key) => (active === key ? ' aria-current="page"' : "");
  const emirates = EMIRATES.map(([n]) => `<a href="${base}emirates/${slug(n)}.html"${cur(`em:${n}`)}>${esc(n)}</a>`).join("");
  const topics = CATEGORIES.map(([n]) => `<a href="${base}topics/${slug(n)}.html"${cur(`tp:${n}`)}>${esc(n)}</a>`).join("");
  return `<header class="masthead"><div class="wrap mast-row">
  <div class="brandbox">
    <a class="brand logo" href="${base}./"><img src="${base}assets/logo.png" alt="${esc(SITE.name)}" width="64" height="64"></a>
    <div class="tagline">${esc(SITE.tagline)}</div>
  </div>
  <nav class="nav" aria-label="Quick links">
    <a class="hot" href="${base}launches/"${cur("launches")}>🔥 New launches</a>
    <a href="${base}./#feed"${cur("news")}>Latest</a>
    <a href="${base}feed.xml">RSS</a>
  </nav>
  <details class="menu">
    <summary>☰ Menu</summary>
    <div class="panel">
      <section class="grp">
        <h4>Read</h4>
        <a class="row" href="${base}./"${cur("news")}><b>Latest news</b><span>Every hour, from UAE publishers</span></a>
        <a class="row hot-link" href="${base}launches/"${cur("launches")}><b>🔥 New launches</b><span>Developer projects, with key facts</span></a>
        <a class="row" href="${base}guides/"${cur("guides")}><b>Buying guides</b><span>Costs, rules and checklists</span></a>
        <a class="row" href="${base}archive.html"${cur("archive")}><b>All news</b><span>Every story, newest first</span></a>
      </section>
      <section class="grp">
        <h4>Emirates</h4>
        <div class="pills">${emirates}</div>
      </section>
      <section class="grp">
        <h4>Topics</h4>
        <div class="pills">${topics}</div>
      </section>
      <section class="grp about">
        <h4>About</h4>
        <div class="links">
          <a href="${base}about.html"${cur("about")}>About us</a>
          <a href="${base}editorial-policy.html">Editorial policy</a>
          <a href="${base}contact.html"${cur("contact")}>Contact</a>
          <a href="${base}privacy.html">Privacy</a>
          <a href="${base}feed.xml">RSS</a>
        </div>
      </section>
    </div>
  </details>
</div></header>`;
}
