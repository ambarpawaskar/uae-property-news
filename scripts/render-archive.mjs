// /archive.html: every story the site holds, newest first, as a plain list (no photos, so no repeats).
import { SITE } from "../config.mjs";
import { esc, fmt } from "./render.mjs";
import { magShell } from "./mag-shell.mjs";

const when = (iso) => fmt(iso, { day: "numeric", month: "short", year: "numeric" });

export function renderArchive(items, updated) {
  const rows = items.map((i) => `<li>
    <span class="a-date">${esc(when(i.date))}</span>
    <div><a href="${esc(i.link)}" target="_blank" rel="noopener nofollow">${esc(i.title)}</a>
    <span class="a-meta">${esc(i.source || "")}${i.emirates?.[0] ? " · " + esc(i.emirates[0]) : ""}</span></div>
  </li>`).join("");
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="./">Home</a> / All news</div>
  <h1>All property news</h1>
  <p class="dek">Every story we hold, newest first. Each links to the original article.</p>
  <div class="meta">${items.length} stories · updated hourly</div>
</section>
<main class="wrap">
  <ol class="archive">${rows}</ol>
</main>`;
  return magShell({
    title: `All Property News | ${SITE.name}`,
    description: "Every UAE property story we hold, newest first, linked to the original reports.",
    canonical: SITE.url.replace(/\/?$/, "/") + "archive.html",
    base: "",
    body,
    updated,
    active: "archive",
    css: `.archive{list-style:none;margin:20px 0 50px;padding:0;border-top:1px solid var(--rule)}
.archive li{display:grid;grid-template-columns:96px 1fr;gap:12px;padding:14px 0;border-bottom:1px solid var(--rule)}
.archive .a-date{font-size:12.5px;color:var(--ink2);padding-top:3px}
.archive a{font:600 16px/1.35 Newsreader,Georgia,serif}
.archive a:hover{color:var(--accent)}
.archive .a-meta{display:block;font-size:12.5px;color:var(--ink2);margin-top:4px}`,
  });
}
