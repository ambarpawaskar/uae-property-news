// Magazine layout: hero lead, new-launches band, photo-or-type story cards, sidebar.
// Selected with SITE.layout = "magazine" in config.mjs. Uses only real stories and launches
// from data/; no sample content. Stories without a feed image get a text-led card.
import { SITE, ADS } from "../config.mjs";
import { esc, safeUrl, fmt, ad, adsLive, footerLinks } from "./render.mjs";

const CSS = `
*{box-sizing:border-box}
:root{--bg:#f4f2ed;--card:#fffdf9;--ink:#161513;--ink2:#5a564f;--rule:#e5dfd4;--accent:#0f6b5c;--gold:#c2872b;--gold-soft:#fbf3e1}
html,body{background:var(--bg);overflow-x:clip}
body{margin:0;color:var(--ink);font:14.5px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
.wrap{max-width:1200px;margin:0 auto;padding:0 20px}
.mono{font-family:'JetBrains Mono',ui-monospace,monospace}
.badge{display:inline-block;background:var(--accent);color:#fff;font:700 10.5px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;border-radius:99px}
.badge.gold{background:var(--gold)}
.kicker{font:700 10.5px Inter,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:var(--accent)}
.masthead{padding:22px 0 14px;border-bottom:1px solid var(--rule)}
.masthead .wrap{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.brand{font:600 clamp(26px,3.4vw,36px)/1 Newsreader,Georgia,serif;letter-spacing:-.02em}
.brand span{color:var(--accent)}
.tagline{font-size:12.5px;color:var(--ink2);margin-top:4px}
.nav{display:flex;gap:8px;flex-wrap:wrap}
.nav a{font:600 12.5px Inter,sans-serif;padding:7px 13px;border-radius:99px;background:#fff;border:1px solid var(--rule);color:var(--ink)}
.nav a.hot{background:var(--ink);color:#fff;border-color:var(--ink)}
.hero{position:relative;margin:22px 0 0;min-height:460px;border-radius:18px;overflow:hidden;background:linear-gradient(135deg,#1d2a2a,#0f1716);color:#fff;display:flex;align-items:flex-end}
.hero img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,14,.1) 0%,rgba(10,12,14,.9) 100%)}
.hero-body{position:relative;z-index:2;padding:34px;max-width:760px}
.hero h1{font:600 clamp(30px,4.6vw,54px)/1.06 Newsreader,Georgia,serif;letter-spacing:-.02em;margin:10px 0 12px}
.hero h1 a:hover,.card h3 a:hover{text-decoration:underline}
.hero p{margin:0 0 14px;color:rgba(255,255,255,.9);max-width:620px}
.meta{font-size:12.5px;color:var(--ink2)}
.hero .meta{color:rgba(255,255,255,.75)}
.readmore{display:inline-block;background:#fff;color:#111;font:600 13px Inter,sans-serif;padding:10px 18px;border-radius:99px}
.sec{display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:6px 14px;margin:30px 0 14px;border-bottom:2px solid var(--ink);padding-bottom:8px}
.sec h2{font:600 clamp(24px,3vw,32px)/1.05 Newsreader,Georgia,serif;margin:0}
.sec a{font-size:12.5px;font-weight:600;color:var(--accent);text-transform:uppercase;letter-spacing:.08em}
.launches{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.launch{background:var(--card);border:1px solid var(--rule);border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:6px;transition:transform .25s}
.launch:hover{transform:translateY(-3px)}
.launch h3{font:600 21px/1.2 Newsreader,Georgia,serif;margin:0}
.launch .meta{margin-top:auto;padding-top:10px}
.main{display:grid;grid-template-columns:1fr 300px;gap:26px;padding-bottom:50px}
.grid{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.card{background:var(--card);border:1px solid var(--rule);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.card .media{aspect-ratio:16/10;overflow:hidden;background:#e9e3d6}
.card .media img{width:100%;height:100%;object-fit:cover}
.card .text-lead{aspect-ratio:auto;padding:18px 18px 0;display:flex;align-items:flex-start;background:linear-gradient(135deg,#eef4f1,#f8f3e7)}
.card .body{padding:14px 16px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.card h3{font:600 19px/1.24 Newsreader,Georgia,serif;margin:0}
.card p{margin:0;color:var(--ink2);font-size:13px}
.card .foot{margin-top:auto;padding-top:10px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--ink2)}
.side{display:flex;flex-direction:column;gap:16px}
.box{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:15px}
.box h4{margin:0 0 10px;font:700 11px Inter,sans-serif;text-transform:uppercase;letter-spacing:.1em;color:var(--ink2)}
.box div{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--rule);font-size:13px}
.box div:last-child{border-bottom:0}
.ad{margin:18px 0}
.ad-label{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin-bottom:4px}
.ad-ph{border:1px dashed var(--rule);border-radius:10px;padding:26px;text-align:center;color:var(--ink2);font-size:12px}
.foot-site{border-top:1px solid var(--rule);padding:26px 0 40px;color:var(--ink2);font-size:13px}
@media (max-width:940px){.main{grid-template-columns:1fr}.launches{grid-template-columns:1fr}.grid{grid-template-columns:1fr}}
@media (max-width:600px){.hero{min-height:380px}.hero-body{padding:22px}.masthead .wrap{justify-content:flex-start}}
`;

const when = (iso) => fmt(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const link = (href, cls = "") => (href ? ` href="${esc(safeUrl(href))}" target="_blank" rel="noopener nofollow"` : "");

function heroHtml(lead, updated) {
  const img = lead.image
    ? `<img src="${esc(safeUrl(lead.image))}" alt="" loading="eager" referrerpolicy="no-referrer" onerror="this.remove()">`
    : "";
  return `<section class="hero" aria-label="Top story">
  ${img}
  <div class="hero-body">
    <span class="badge">${lead.emirates?.[0] ? esc(lead.emirates[0]) + " · " : ""}Top story</span>
    <h1><a${link(lead.link)}>${esc(lead.title)}</a></h1>
    ${lead.summary ? `<p>${esc(lead.summary.slice(0, 260))}</p>` : ""}
    <div class="meta" style="margin-bottom:14px">${esc(lead.source || "")} · ${esc(when(lead.date))}</div>
    <a class="readmore"${link(lead.link)}>Read at source →</a>
  </div>
</section>`;
}

function launchesHtml(launches) {
  if (!launches.length) return "";
  const cards = launches.slice(0, 3).map((l) => `<a class="launch" href="launches/${esc(l.slug)}.html">
    <span class="kicker">New launch · ${esc(l.emirate || "UAE")}</span>
    <h3>${esc(l.project)}</h3>
    <div class="meta">${esc(l.developer || "Developer not yet stated")}${l.area ? ` · ${esc(l.area)}` : ""}</div>
  </a>`).join("");
  return `<section aria-label="New launches">
  <div class="sec"><h2>New launches</h2><a href="launches/">All launches →</a></div>
  <div class="launches">${cards}</div>
</section>`;
}

function cardHtml(i) {
  const media = i.image
    ? `<div class="media"><img src="${esc(safeUrl(i.image))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.parentNode.querySelector('.media')?.remove()"></div>`
    : `<div class="media text-lead" style="aspect-ratio:auto;min-height:0"><span class="kicker" style="padding:14px 0">${esc(i.emirates?.[0] || "UAE property")}</span></div>`;
  return `<article class="card">
  ${media}
  <div class="body">
    <h3><a${link(i.link)}>${esc(i.title)}</a></h3>
    ${i.summary ? `<p>${esc(i.summary.slice(0, 180))}</p>` : ""}
    <div class="foot"><span>${esc(i.source || "")}</span><span>${esc(when(i.date))}</span></div>
  </div>
</article>`;
}

export function renderMagazine(items, updated, launches = []) {
  const recent = items.filter((i) => Date.parse(updated) - Date.parse(i.date) < 864e5);
  const lead = recent.find((i) => i.image && i.summary) || items[0];
  const rest = items.filter((i) => i !== lead);
  const feed = rest.slice(0, 24);
  const counts = {};
  for (const i of items.slice(0, 200)) for (const e of i.emirates || []) counts[e] = (counts[e] || 0) + 1;
  const emirateRows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([n, c]) => `<div><span>${esc(n)}</span><b>${c} stories</b></div>`).join("");
  const launchList = [...launches].sort((a, b) => (b.updated || "").localeCompare(a.updated || ""));
  const adsHead = adsLive()
    ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.client)}" crossorigin="anonymous"></script>`
    : "";

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SITE.name)}: Dubai & UAE Real Estate News</title>
<meta name="description" content="${esc(SITE.tagline)}">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
${adsHead}
<style>${CSS}</style>
</head>
<body>
<header class="masthead">
  <div class="wrap">
    <div>
      <a class="brand" href="./">UAE Property <span>Wire</span></a>
      <div class="tagline">${esc(SITE.tagline)}</div>
    </div>
    <nav class="nav" aria-label="Sections">
      <a class="hot" href="launches/">New launches</a>
      <a href="#feed">Latest</a>
      <a href="feed.xml">RSS</a>
    </nav>
  </div>
</header>

<main class="wrap">
  ${lead ? heroHtml(lead, updated) : ""}
  ${ad("header", "ad-top", "Header · responsive")}
  ${launchesHtml(launchList)}

  <div class="sec" id="feed"><h2>Latest property news</h2><span class="meta">Updated hourly · ${esc(when(updated))}</span></div>
  <div class="main">
    <div class="grid">${feed.map(cardHtml).join("")}</div>
    <aside class="side">
      ${ad("sidebar", "ad-side", "Sidebar · 300×250")}
      <div class="box"><h4>Stories by emirate · last 200</h4>${emirateRows || "<div>No data yet</div>"}</div>
    </aside>
  </div>
</main>

<footer class="foot-site"><div class="wrap">${footerLinks()} · © ${esc(SITE.name)}</div></footer>
</body>
</html>`;
}
