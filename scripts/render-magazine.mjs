// Magazine layout, matching the approved design: full-bleed hero, sponsor band,
// featured launches with photos, story grid with photos, sidebar.
// Selected with SITE.layout = "magazine" in config.mjs.
// Photos come from assets/ (copied into the site by build.mjs). Anything standing in for a
// real story or launch is marked "Illustrative", so no stock photo passes as the story's own.
import { claimImage } from "./image-registry.mjs";
import { SITE, ADS } from "../config.mjs";
import { esc, safeUrl, fmt, ad, adsLive, footerLinks, siteJsonLd, analyticsHead, analyticsBody } from "./render.mjs";
import { magHeader, HEADER_CSS, slug } from "./mag-header.mjs";

const PHOTO = {
  skyline: "assets/photo-01.jpg",
  villa: "assets/photo-02.jpg",
  beach: "assets/photo-04.jpg",
  offices: "assets/photo-05.jpg",
};
const STORY_FALLBACK = [PHOTO.skyline, PHOTO.villa, PHOTO.beach, PHOTO.offices];

// One pool per page. A stock photo is handed out once; when the pool is empty, a card gets a
// typographic placeholder instead of a repeat. Real publisher images are also used at most once.
export function makePhotoPool(base = "") {
  const free = [...STORY_FALLBACK];
  return {
    // Next stock photo not used anywhere in this build, or null (the card then gets a placeholder).
    take() { while (free.length) { const src = free.shift(); if (claimImage(src)) return base + src; } return null; },
    claim(url, owner) { return claimImage(url, owner); },
    // First candidate photo not used anywhere in this build by another story.
    pickFrom(list = [], owner) { for (const c of list) if (c.url && claimImage(c.url, owner)) return c; return null; },
  };
}
const placeholder = (label) => `<div class="frame ph" data-ph="${esc(label)}"></div>`;

export const SEARCH_CSS = `
.search{display:flex;gap:8px;margin:18px 0 0}
.search input{flex:1;min-width:0;font:400 15px Inter,sans-serif;color:var(--ink);background:#fff;border:1px solid var(--rule);border-radius:99px;padding:12px 18px;outline:none}
.search input:focus{border-color:var(--accent)}
.search button{font:600 14px Inter,sans-serif;background:var(--ink);color:#fff;border:0;border-radius:99px;padding:0 18px;cursor:pointer}
.qlinks{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0 0}
.qlinks a{font:500 13px Inter,sans-serif;color:var(--ink);background:#fff;border:1px solid var(--rule);border-radius:99px;padding:6px 13px}
.qlinks a:hover{border-color:var(--ink)}
`;

const TAG_RE = {
  launch: /launch|residen|project|handover|unveil/i,
  rent: /rent|lease|tenan|eviction|landlord/i,
  policy: /law|rule|regulat|visa|golden|registr|DLD|decree/i,
  finance: /mortgage|price|fee|loan|invest|yield|sales?\b/i,
  dev: /emaar|aldar|damac|nakheel|sobha|meraas|binghatti|ellington|azizi|danube|omniyat|imkan|modon|arada|select group|eagle hills|ancient builders|developer/i,
};
// Topic and emirate tags used by the home page filter tabs.
const tagsFor = (i) => [
  ...Object.entries(TAG_RE).filter(([, re]) => re.test(`${i.title} ${i.summary || ""}`)).map(([k]) => k),
  ...(i.emirates || []).map((e) => "em:" + slug(e)),
].join(" ");

export const CSS = `
*{box-sizing:border-box}
:root{--bg:#f4f2ed;--card:#fffdf9;--ink:#161513;--ink2:#5a564f;--rule:#e5dfd4;--accent:#0f6b5c;--gold:#c2872b;--gold-soft:#fbf3e1;--red:#e53b2c}
html,body{background:var(--bg);overflow-x:clip}
body{margin:0;color:var(--ink);font:14.5px/1.5 Inter,system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
img{display:block;max-width:100%}
.wrap{max-width:1200px;margin:0 auto;padding:0 20px}
.badge{display:inline-block;background:var(--red);color:#fff;font:700 10.5px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;padding:4px 10px;border-radius:99px}
.badge.gold{background:var(--gold)}
.badge.green{background:var(--accent)}
.kicker{font:700 10.5px Inter,sans-serif;letter-spacing:.09em;text-transform:uppercase;color:var(--accent)}
.meta{font-size:12.5px;color:var(--ink2)}
.btn{display:inline-flex;align-items:center;gap:6px;font:600 13px Inter,sans-serif;padding:10px 18px;border-radius:99px}
.btn-white{background:#fff;color:#111}
.btn-gold{background:var(--gold);color:#fff}
.btn-dark{background:var(--ink);color:#fff}
.masthead{padding:22px 0 16px}
.masthead .wrap{display:flex;justify-content:space-between;align-items:center;gap:14px;flex-wrap:wrap}
.brand{font:600 clamp(26px,3.4vw,36px)/1 Newsreader,Georgia,serif;letter-spacing:-.02em}
.brand span{color:#2fbf8f}
.tagline{font-size:12.5px;color:var(--ink2);margin-top:4px}
.nav{display:flex;gap:8px;flex-wrap:wrap}
.nav a{font:600 12.5px Inter,sans-serif;padding:7px 13px;border-radius:99px;background:#fff;border:1px solid var(--rule)}
.nav a.hot{background:linear-gradient(135deg,#ff8a1f,#e53b2c);color:#fff;border-color:transparent}
.brand.logo img{height:92px;width:auto}
.hero{position:relative;margin-top:6px;min-height:520px;border-radius:18px;overflow:hidden;color:#fff;display:flex;align-items:flex-end;background:#0d1012}
.hero>img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 55%}
.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,12,14,.5) 0%,rgba(10,12,14,.2) 40%,rgba(10,12,14,.88) 100%)}
.hero-body{position:relative;z-index:2;padding:34px;max-width:780px}
.hero h1{font:600 clamp(30px,4.8vw,56px)/1.05 Newsreader,Georgia,serif;letter-spacing:-.02em;margin:10px 0 12px}
.hero h1 a:hover,.card h3 a:hover,.feat h3 a:hover{text-decoration:underline}
.hero p{margin:0 0 16px;color:rgba(255,255,255,.9);max-width:640px}
.hero .meta{color:rgba(255,255,255,.75);margin-bottom:16px;display:block}
.band{margin:18px 0;background:var(--gold-soft);border:1.5px solid #e2be78;border-radius:14px;padding:14px 18px;display:flex;align-items:center;justify-content:space-between;gap:14px;flex-wrap:wrap}
.band strong{display:block;font-size:15px}
.band span{font-size:12.5px;color:var(--ink2)}
.sec{display:flex;justify-content:space-between;align-items:end;flex-wrap:wrap;gap:6px 14px;margin:30px 0 14px;border-bottom:2px solid var(--ink);padding-bottom:8px}
.sec h2{font:600 clamp(24px,3vw,34px)/1.05 Newsreader,Georgia,serif;margin:0}
.sec a,.sec .meta{font-size:12.5px;font-weight:600;text-transform:uppercase;letter-spacing:.08em}
.sec a{color:var(--accent)}
.feats{display:grid;grid-template-columns:repeat(3,1fr);gap:18px}
.feat{background:var(--card);border:1px solid var(--rule);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:transform .25s,box-shadow .25s}
.feat:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(0,0,0,.08)}
.frame{position:relative;aspect-ratio:4/3;overflow:hidden;background:#d9d3c6}
.frame img{width:100%;height:100%;object-fit:cover}
.frame .badge{position:absolute;top:12px;left:12px}
.frame .price{position:absolute;bottom:12px;left:12px;background:rgba(12,14,16,.82);color:#fff;font:700 12.5px Inter,sans-serif;padding:6px 12px;border-radius:8px}
.illus{position:absolute;bottom:8px;right:8px;background:rgba(12,14,16,.6);color:#fff;font:600 10px Inter,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:3px 8px;border-radius:6px}
.feat .body{padding:16px;display:flex;flex-direction:column;gap:6px;flex:1}
.feat h3{font:600 22px/1.2 Newsreader,Georgia,serif;margin:0}
.feat .foot{margin-top:auto;padding-top:10px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;align-items:center;font-size:12px;color:var(--ink2)}
.feat .foot a{color:var(--accent);font-weight:700}
.main{display:grid;grid-template-columns:1fr 300px;gap:26px;padding-bottom:50px}
.cards{display:grid;grid-template-columns:repeat(2,1fr);gap:18px}
.card{background:var(--card);border:1px solid var(--rule);border-radius:14px;overflow:hidden;display:flex;flex-direction:column}
.card .frame{aspect-ratio:16/10}
.card .body{padding:15px 16px;display:flex;flex-direction:column;gap:6px;flex:1}
.card h3{font:600 19px/1.24 Newsreader,Georgia,serif;margin:0}
.card p{margin:0;color:var(--ink2);font-size:13px}
.card .foot{margin-top:auto;padding-top:10px;border-top:1px solid var(--rule);display:flex;justify-content:space-between;gap:10px;font-size:12px;color:var(--ink2)}
.side{display:flex;flex-direction:column;gap:16px}
.box{background:var(--card);border:1px solid var(--rule);border-radius:12px;padding:15px}
.box h4{margin:0 0 10px;font:700 11px Inter,sans-serif;text-transform:uppercase;letter-spacing:.1em;color:var(--ink2)}
.box div{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--rule);font-size:13px}
.box div:last-child{border-bottom:0}
.box a{display:flex;justify-content:space-between;padding:6px 0;border-bottom:1px solid var(--rule);font-size:13px;color:var(--ink)}
.box a:last-child{border-bottom:0}
.box a:hover{color:var(--accent)}
.adbox{background:var(--card);border:1.5px dashed #d8cfbd;border-radius:12px;padding:22px;text-align:center}
.adbox strong{display:block;font:600 19px/1.2 Newsreader,Georgia,serif;margin:8px 0 6px}
.adbox p{margin:0 0 12px;font-size:12.5px;color:var(--ink2)}
.ad{margin:18px 0}
.ad-label{display:block;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink2);margin-bottom:4px}
.ad-ph{border:1px dashed var(--rule);border-radius:10px;padding:26px;text-align:center;color:var(--ink2);font-size:12px}
.foot-site{border-top:1px solid var(--rule);padding:26px 0 40px;color:var(--ink2);font-size:13px}
@media (max-width:940px){.main{grid-template-columns:1fr}.feats{grid-template-columns:1fr 1fr}.cards{grid-template-columns:1fr}}
${SEARCH_CSS}
.frame .credit{position:absolute;left:12px;bottom:10px;z-index:3;max-width:62%;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:500 10.5px Inter,sans-serif;color:#fff;background:rgba(0,0,0,.45);padding:3px 9px;border-radius:99px}
.frame .credit a{color:#fff;text-decoration:underline}
.frame a.thumb{position:absolute;inset:0;z-index:1;display:block}
.frame a.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.hero>a.thumb{position:absolute;inset:0;z-index:0;display:block}
.hero>a.thumb img{width:100%;height:100%;object-fit:cover}
.hero.noimg{background:#1b1b1b}
.card .readmore{display:inline-block;margin-top:10px;font:600 13px Inter,sans-serif;color:var(--accent);text-decoration:none;border-bottom:1px solid currentColor}
.card .readmore:hover{color:var(--ink)}
.ticker-bar{display:flex;align-items:center;gap:14px;background:#fff;border:1px solid var(--rule);border-radius:12px;padding:10px 14px;margin:18px 0 0;overflow:hidden}
.tk-label{flex:0 0 auto;font:700 10.5px Inter,sans-serif;letter-spacing:.1em;text-transform:uppercase;color:#fff;background:var(--red);padding:4px 10px;border-radius:99px}
.tk-viewport{flex:1;min-width:0;overflow:hidden;mask-image:linear-gradient(90deg,transparent,#000 3%,#000 97%,transparent)}
.tk-track{display:flex;width:max-content;animation:tk 90s linear infinite}
.tk-track>div{display:flex;align-items:center;white-space:nowrap}
.tk-track a{font:500 13.5px Inter,sans-serif;color:var(--ink);padding-right:8px}
.tk-track a:hover{color:var(--accent)}
.tk-sep{color:var(--gold);padding:0 16px}
.tk-viewport:hover .tk-track{animation-play-state:paused}
@keyframes tk{from{transform:translateX(0)}to{transform:translateX(-50%)}}
@media (prefers-reduced-motion:reduce){.tk-track{animation:none}}
.ad-reserved{display:flex;align-items:center;justify-content:center;min-height:250px;border:1px dashed var(--rule);border-radius:14px;background:#faf7f0;color:var(--ink2);font-size:12px}
.ad-feed{grid-column:1/-1;min-height:140px}
.feedcol{min-width:0}
.side{position:sticky;top:16px;align-self:start}
.ad-tall.ad-reserved{min-height:600px}
.m-only{display:none}
.cards .m-only{grid-column:1/-1}
@media (max-width:940px){.m-only{display:block}}
.tabs{display:flex;gap:8px;overflow-x:auto;padding:4px 0 18px;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tabs button{flex:0 0 auto;border:1px solid var(--rule);background:#fff;color:var(--ink);font:500 13.5px Inter,sans-serif;padding:8px 14px;border-radius:99px;cursor:pointer}
.tabs button[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#fff}
.cards .card.hidden{display:none}
.cards .card.cover{grid-column:1/-1}
.cards .card.cover .frame{aspect-ratio:16/9}
.cards .card.cover h3{font-size:26px}
.frame.ph{background:linear-gradient(135deg,#e7efeb,#f7f0de);display:flex;align-items:center;justify-content:center;padding:16px;text-align:center}
.frame.ph::after{content:attr(data-ph);font:600 22px/1.2 Newsreader,Georgia,serif;color:var(--accent);text-align:center}
.view-all{display:inline-block;margin:6px 0 40px;font:600 14px Inter,sans-serif;color:var(--accent);border-bottom:2px solid var(--accent);padding-bottom:2px}
@media (max-width:600px){.brand.logo img{height:72px}.hero{min-height:440px}.hero-body{padding:22px}.feats{grid-template-columns:1fr}.band{padding:12px}}
`;

const when = (iso) => fmt(iso, { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", hour12: false });
const ext = (href) => (href ? ` href="${esc(safeUrl(href))}" target="_blank" rel="noopener nofollow"` : ` href="#"`);
// If a feed photo is missing or blocked, drop back to an illustrative photo instead of an empty box.
const fallbackOnError = (src) => `onerror="this.onerror=null;this.src='${src}'"`;

// Search bar and quick links. Searching opens the full archive, filtered to the query.

function searchHtml() {
  return `<form class="search" role="search" action="archive.html" method="get">
    <input type="search" name="q" placeholder="Search news, developers, areas" aria-label="Search news" autocomplete="off">
    <button type="submit">Search</button>
  </form>
  <div class="qlinks" aria-label="Quick links"><a href="launches/">New launches</a><a href="guides/">Buying guides</a><a href="archive.html">All news</a></div>`;
}

// Scrolling strip of the latest headlines, placed under the masthead. Pauses on hover.
function tickerHtml(list) {
  if (!list.length) return "";
  const one = list.map((i) => `<a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener nofollow">${esc(i.title)}</a>`).join('<span class="tk-sep">•</span>');
  return `<div class="ticker-bar" role="region" aria-label="Latest headlines"><span class="tk-label">Latest</span><div class="tk-viewport"><div class="tk-track"><div>${one}<span class="tk-sep">•</span></div><div aria-hidden="true">${one}<span class="tk-sep">•</span></div></div></div></div>`;
}

function heroHtml(lead, pool) {
  const owner = lead.link || lead.id || lead.title;
  const own = lead.image && pool.claim(lead.image, owner);
  const src = own ? safeUrl(lead.image) : pool.take();
  const img = src ? `<img src="${esc(src)}" alt="${own ? "" : esc(`Illustrative image: ${lead.title}`)}" loading="eager" referrerpolicy="no-referrer" onerror="this.remove()">` : "";
  const media = img && lead.link ? `<a class="thumb" aria-label="${esc(lead.title)}"${ext(lead.link)}>${img}</a>` : img;
  return `<section class="hero${img ? "" : " noimg"}" aria-label="Top story">
  ${media}
  <div class="hero-body">
    <span class="badge">${lead.emirates?.[0] ? esc(lead.emirates[0]) + " · " : ""}Top story</span>
    <h1><a${ext(lead.link)}>${esc(lead.title)}</a></h1>
    ${lead.summary ? `<p>${esc(lead.summary)}</p>` : ""}
    <span class="meta">${esc(lead.source || "")} · ${esc(when(lead.date))}</span>
    <a class="btn btn-white"${ext(lead.link)}>Read full story at ${esc(lead.source || "the source")} →</a>
  </div>
</section>`;
}

function launchCard(l, pool) {
  const photo = pool.take();
  const href = `launches/${esc(l.slug)}.html`;
  const media = photo
    ? `<a class="thumb" href="${href}" aria-label="${esc(l.project)}"><img src="${photo}" alt="Illustrative image: ${esc(l.project)}"></a><span class="illus">Illustrative</span>`
    : `<a class="thumb" href="${href}" aria-label="${esc(l.project)}">${placeholder(l.emirate || "UAE")}</a>`;
  const frame = `<div class="frame">${media}</div>`;
  return `<article class="feat">
  ${frame.replace('</div>', '<span class="badge">New launch</span><span class="price">' + esc(l.emirate || "UAE") + '</span></div>')}
  <div class="body">
    <span class="kicker">${esc(l.developer || "Developer not yet stated")}${l.area ? " · " + esc(l.area) : ""}</span>
    <h3><a href="launches/${esc(l.slug)}.html">${esc(l.project)}</a></h3>
    <div class="foot"><span>${esc(l.emirate || "UAE")}</span><a href="launches/${esc(l.slug)}.html">View launch →</a></div>
  </div>
</article>`;
}

export function cardHtml(i, n, base = "", pool = makePhotoPool(base)) {
  const owner = i.link || i.id || i.title;
  const own = i.image && pool.claim(i.image, owner);
  const found = own ? null : pool.pickFrom(i.photos, owner);
  const stock = own || found ? null : pool.take();
  const phOnError = `onerror="var f=this.closest('.frame');f.classList.add('ph');f.dataset.ph='${esc(i.emirates?.[0] || "UAE")}';this.remove();f.querySelector('.credit')?.remove()"`;
  const src = own ? safeUrl(i.image) : found ? safeUrl(found.url) : stock;
  const alt = own ? "" : `Illustrative image: ${i.title}`;
  const img = src ? `<img src="${esc(src)}" alt="${esc(alt)}" loading="lazy" referrerpolicy="no-referrer" ${found ? "" : ""}${phOnError}>` : "";
  const thumb = src && i.link ? `<a class="thumb" aria-label="${esc(i.title)}"${ext(i.link)}>${img}</a>` : img;
  const illus = found || stock ? `<span class="illus">Illustrative</span>` : "";
  const credit = found ? `<span class="credit">Photo: <a href="${esc(safeUrl(found.page))}" target="_blank" rel="noopener">${esc(found.creator)}</a> · ${esc(found.license)}</span>` : "";
  const frame = src
    ? `<div class="frame">${thumb}${illus}${credit}${i.emirates?.[0] ? `<span class="badge green" style="position:absolute;top:12px;left:12px;z-index:2">${esc(i.emirates[0])}</span>` : ""}</div>`
    : `<div class="frame">${placeholder(i.emirates?.[0] || "UAE")}</div>`;
  const excerpt = i.summary ? `<p>${esc(i.summary)}</p>` : "";
  const more = i.link ? `<a class="readmore"${ext(i.link)}>Read full story at ${esc(i.source || "the source")} →</a>` : "";
  return `<article class="card">
  ${frame}
  <div class="body">
    <h3><a${ext(i.link)}>${esc(i.title)}</a></h3>
    ${excerpt}
    ${more}
    <div class="foot"><span>${esc(i.source || "")}</span><span>${esc(when(i.date))}</span></div>
  </div>
</article>`;
}

export function renderMagazine(items, updated, launches = []) {
  const recent = items.filter((i) => Date.parse(updated) - Date.parse(i.date) < 864e5);
  const lead = recent.find((i) => i.image && i.summary) || items[0];
  const feed = items.filter((i) => i !== lead).slice(0, 24);
  const pool = makePhotoPool();
  const heroOut = lead ? heroHtml(lead, pool) : "";
  const counts = {};
  for (const i of items.slice(0, 200)) for (const e of i.emirates || []) counts[e] = (counts[e] || 0) + 1;
  const emirateRows = Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([n, c]) => `<a href="emirates/${slug(n)}.html"><span>${esc(n)}</span><b>${c} stories</b></a>`).join("");
  const launchList = [...launches].sort((a, b) => (b.updated || "").localeCompare(a.updated || "")).slice(0, 3);
  const adsHead = adsLive()
    ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.client)}" crossorigin="anonymous"></script>`
    : "";

  const launchOut = launchList.map((l) => launchCard(l, pool)).join("");
  const feedCards = feed.map((i, n) =>
    cardHtml(i, n, "", pool)
      .replace('<article class="card"', `<article class="card${n < 2 ? " cover" : ""}" data-tags="${tagsFor(i)}"`));
  // An in-feed ad slot sits after the sixth story.
  // Phones have no sidebar, so its emirate list appears in the feed after the sixth story (hidden on desktop).
  const emirateBox = `<div class="box m-only"><h4>Stories by emirate · last 200</h4>${emirateRows || "<div>No data yet</div>"}</div>`;
  const inFeedAd = ad("inFeed", "ad-feed", "In-feed · between stories");
  const feedOut = [
    ...feedCards.slice(0, 6), inFeedAd, emirateBox,
    ...feedCards.slice(6, 15), inFeedAd,
    ...feedCards.slice(15),
  ].join("");

  return `<!doctype html>
<html lang="en">
<head>
${analyticsHead()}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SITE.name)}: Dubai & UAE Real Estate News</title>
<meta name="description" content="${esc(SITE.tagline)}">
<link rel="canonical" href="${SITE.url.replace(/\/?$/, "/")}">
<meta property="og:title" content="${esc(SITE.name)}: Dubai & UAE Real Estate News">
<meta property="og:description" content="${esc(SITE.tagline)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${SITE.url.replace(/\/?$/, "/")}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:image" content="${SITE.url.replace(/\/?$/, "/")}assets/photo-01.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(SITE.name)}: Dubai & UAE Real Estate News">
<meta name="twitter:description" content="${esc(SITE.tagline)}">
<meta name="twitter:image" content="${SITE.url.replace(/\/?$/, "/")}assets/photo-01.jpg">
${siteJsonLd()}
<link rel="icon" type="image/png" href="assets/logo.png">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
${adsHead}
<style>${CSS}${HEADER_CSS}</style>
</head>
<body>
${analyticsBody()}
${magHeader({ active: "news" })}

<main class="wrap">
  ${searchHtml()}
  ${tickerHtml(items.slice(0, 12))}
  ${heroOut}

  <div class="band">
    <div>
      <span class="badge gold">Advertise</span>
      <strong style="margin-top:6px">Put your project in front of UAE property buyers</strong>
      <span>Sponsored launches, banners and newsletter placements</span>
    </div>
    <a class="btn btn-gold" href="contact.html">Get the media kit →</a>
  </div>

  ${launchList.length ? `<div class="sec"><h2>Featured developer launches</h2><a href="launches/">All launches →</a></div>
  <div class="feats">${launchOut}</div>` : ""}

  <div class="sec" id="feed"><h2>Latest property news</h2><span class="meta">Updated hourly · ${esc(when(updated))}</span></div>
  <nav class="tabs" aria-label="Filter news">
    <button aria-pressed="true" data-f="all">All</button>
    <button aria-pressed="false" data-f="launch">Launches</button>
    <button aria-pressed="false" data-f="rent">Rentals</button>
    <button aria-pressed="false" data-f="policy">Policy</button>
    <button aria-pressed="false" data-f="finance">Finance</button>
    <button aria-pressed="false" data-f="dev">Developers</button>
    <button aria-pressed="false" data-f="em:dubai">Dubai</button>
    <button aria-pressed="false" data-f="em:abu-dhabi">Abu Dhabi</button>
  </nav>
  <div class="main">
    <div class="feedcol">
      <div class="cards">${feedOut}</div>
      <a class="view-all" href="archive.html">See all news →</a>
    </div>
    <aside class="side">
      <div class="adbox">
        <span class="badge gold">Sponsored</span>
        <strong>Private viewings &amp; brochures</strong>
        <p>Your developer's luxury launch, shown to readers who are ready to buy.</p>
        <a class="btn btn-dark" href="contact.html">Book this slot →</a>
      </div>
      ${ad("sidebar", "ad-side ad-tall", "Skyscraper · 300×600")}
      <div class="box"><h4>Stories by emirate · last 200</h4>${emirateRows || "<div>No data yet</div>"}</div>
    </aside>
  </div>
</main>

<footer class="foot-site"><div class="wrap">${footerLinks()} · © ${esc(SITE.name)}</div></footer>
<script>
document.querySelectorAll('.tabs button').forEach(function(b){
  b.addEventListener('click',function(){
    document.querySelectorAll('.tabs button').forEach(function(x){x.setAttribute('aria-pressed',x===b)});
    var f=b.dataset.f;
    document.querySelectorAll('.cards .card').forEach(function(c){
      var t=(c.dataset.tags||'').split(' ');
      c.classList.toggle('hidden', f!=='all' && t.indexOf(f)<0);
    });
  });
});
</script>
</body>
</html>`;
}
