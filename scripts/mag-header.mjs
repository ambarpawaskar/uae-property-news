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
.menu .panel{position:absolute;right:0;top:calc(100% + 10px);width:min(340px,calc(100vw - 32px));background:var(--card);border:1px solid var(--rule);border-radius:16px;padding:12px 18px 16px;box-shadow:0 22px 44px rgba(0,0,0,.16);z-index:60;max-height:78vh;overflow:auto}
.menu h4{margin:14px 0 4px;font:700 10.5px Inter,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2)}
.menu h4:first-child{margin-top:4px}
.menu .panel a{display:block;padding:9px 0;border-bottom:1px solid var(--rule);font:500 14.5px Inter,sans-serif;color:var(--ink)}
.menu .panel a:hover{color:var(--accent)}
.menu .panel a.hot-link{color:#c2410c;font-weight:600}
.menu .two{display:grid;grid-template-columns:1fr 1fr;column-gap:16px}
.menu .two a{padding:8px 0}
.menu .two a:nth-last-child(-n+2){border-bottom:0}
@media (max-width:760px){.mast-row .nav{display:none}}
@media (max-width:600px){.tagline{display:none}.brand.logo img{height:56px}.menu summary{padding:8px 14px}.menu .two{grid-template-columns:1fr}}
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
      <h4>Browse</h4>
      <a href="${base}./"${cur("news")}>Latest news</a>
      <a class="hot-link" href="${base}launches/"${cur("launches")}>🔥 New launches</a>
      <a href="${base}guides/"${cur("guides")}>Buying guides</a>
      <h4>Emirates</h4>
      <div class="two">${emirates}</div>
      <h4>Topics</h4>
      <div class="two">${topics}</div>
      <h4>About</h4>
      <a href="${base}about.html"${cur("about")}>About us</a>
      <a href="${base}editorial-policy.html">Editorial policy</a>
      <a href="${base}contact.html"${cur("contact")}>Contact &amp; advertising</a>
      <a href="${base}privacy.html">Privacy &amp; cookies</a>
      <a href="${base}feed.xml">RSS feed</a>
    </div>
  </details>
</div></header>`;
}
