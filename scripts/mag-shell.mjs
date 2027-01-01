// One look for every page: the magazine masthead, footer and ad slots from render-magazine.mjs,
// plus the styles for launch pages and the About / Editorial / Contact / Privacy pages.
// render-launches.mjs and render-info.mjs hand their pages to magShell() when SITE.layout is "magazine".
import { SITE, ADS } from "../config.mjs";
import { esc, adsLive, ad, footerLinks, siteJsonLd, analyticsHead, analyticsBody } from "./render.mjs";
import { CSS as MAG_CSS } from "./render-magazine.mjs";
import { magHeader, HEADER_CSS } from "./mag-header.mjs";

const MAG_PAGE_CSS = `
.crumbs{font-size:12.5px;color:var(--ink2);margin-top:26px}
.logo img{display:block;width:auto;height:92px}
.crumbs a:hover,.all:hover,.ll a:hover,.srcs a:hover,.lcard h2 a:hover{text-decoration:underline}
.page-head h1{font:600 clamp(32px,4.6vw,52px)/1.08 Newsreader,Georgia,serif;letter-spacing:-.02em;margin:12px 0 10px;max-width:900px}
.dek{font-size:16.5px;color:var(--ink2);max-width:720px;margin:0 0 12px}
.page-head .meta{font-size:12.5px;color:var(--ink2)}
.bar{background:var(--bg);border-bottom:1px solid var(--rule);margin-top:22px;padding:12px 0}
.bar .wrap{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{font:600 12.5px Inter,sans-serif;padding:7px 13px;border-radius:99px;background:#fff;border:1px solid var(--rule);color:var(--ink);cursor:pointer}
.chip[aria-pressed="true"]{background:var(--ink);border-color:var(--ink);color:#fff}
.search{font:14px Inter,sans-serif;padding:9px 16px;border:1px solid var(--rule);border-radius:99px;background:#fff;color:var(--ink);min-width:260px;outline:none}
.search:focus{border-color:var(--accent)}
.lgrid{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin:24px 0 10px}
.lcard{background:var(--card);border:1px solid var(--rule);border-radius:16px;padding:20px;display:flex;flex-direction:column;gap:8px;transition:transform .25s,box-shadow .25s}
.lcard:hover{transform:translateY(-3px);box-shadow:0 14px 30px rgba(0,0,0,.08)}
.lcard.hide{display:none}
.lcard h2{font:600 23px/1.2 Newsreader,Georgia,serif;margin:2px 0 0}
.where{font-size:12.5px;color:var(--ink2)}
.lcard>p{margin:0;color:var(--ink2);font-size:13.5px}
.facts-mini{display:flex;gap:6px;flex-wrap:wrap;margin-top:2px}
.facts-mini span{font-size:11.5px;background:var(--gold-soft);color:#6b4a12;padding:4px 9px;border-radius:99px}
.when{font-size:11.5px;color:var(--ink2);margin-top:auto;padding-top:10px;border-top:1px solid var(--rule)}
.empty{display:none;text-align:center;color:var(--ink2);padding:40px 0}
.empty-state{text-align:center;color:var(--ink2);padding:60px 0}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 300px;gap:30px;padding-top:20px;padding-bottom:50px;align-items:start}
.facts{width:100%;border-collapse:collapse;background:var(--card);border:1px solid var(--rule);border-radius:14px;overflow:hidden;font-size:14px;margin:6px 0 24px}
.facts th,.facts td{text-align:left;padding:11px 16px;border-bottom:1px solid var(--rule);vertical-align:top}
.facts th{width:190px;color:var(--ink2);font-weight:600}
.facts tr:last-child th,.facts tr:last-child td{border-bottom:0}
.info-body{padding-top:12px;padding-bottom:40px}
.body p{font:18px/1.7 Newsreader,Georgia,serif;margin:0 0 16px;color:var(--ink)}
.body ul{font:18px/1.7 Newsreader,Georgia,serif;margin:0 0 16px;padding-left:22px}
.body a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}
.disclose{font-size:12.5px;color:var(--ink2);background:var(--gold-soft);border:1px solid #e2be78;border-radius:12px;padding:12px 16px;margin:20px 0}
h2.sec{display:block;margin:34px 0 12px;border-bottom:2px solid var(--ink);padding-bottom:8px;font:600 clamp(24px,3vw,30px)/1.1 Newsreader,Georgia,serif}
.srcs{list-style:none;margin:0;padding:0}
.srcs li{display:flex;flex-direction:column;gap:3px;padding:12px 0;border-bottom:1px solid var(--rule)}
.srcs a{color:var(--accent);font-weight:600}
.srcs .src-ex{margin:6px 0 2px;font-size:15px;line-height:1.5;color:#333}
.srcs .src-more{font-size:13px;font-weight:600;color:var(--accent);margin-top:2px;align-self:flex-start}
.srcs span{font-size:12.5px;color:var(--ink2)}
aside h4{margin:0 0 10px;font:700 11px Inter,sans-serif;text-transform:uppercase;letter-spacing:.1em;color:var(--ink2)}
.ll{margin:0 0 12px;padding-left:20px}
.ll li{margin-bottom:11px}
.ll a{font-weight:600}
.ll span{display:block;font-size:12.5px;color:var(--ink2)}
.all{font:600 12.5px Inter,sans-serif;text-transform:uppercase;letter-spacing:.08em;color:var(--accent)}
@media (max-width:940px){.lgrid{grid-template-columns:1fr 1fr}.grid{grid-template-columns:1fr}}
@media (max-width:600px){.logo img{height:72px}.lgrid{grid-template-columns:1fr}.search{min-width:0;width:100%}.facts th{width:120px}.body p{font-size:17px}}
`;

// Lazy ad loader (same rules as the homepage: only fill slots that are on screen).
const AD_JS = `<script>(()=>{const p=new Set(document.querySelectorAll("ins.ad-ins"));const f=i=>{if(!p.has(i)||!i.offsetWidth)return;p.delete(i);i.classList.add("adsbygoogle");try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}};if("IntersectionObserver"in window){const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&f(e.target)),{rootMargin:"400px 0px"});p.forEach(i=>io.observe(i))}else p.forEach(f)})();</script>`;

export function magShell({ title, description, canonical, base = "", body, jsonLd = "", updated, active = "", noindex = false, ogType = "website", css = "", image = "photo-01.jpg" }) {
  const root = SITE.url.replace(/\/?$/, "/");
  const shareImage = root + "assets/" + image;
  return `<!doctype html>
<html lang="en">
<head>
${analyticsHead()}
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(canonical)}">${noindex ? '\n<meta name="robots" content="noindex,follow">' : ""}
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:type" content="${ogType}">
<meta property="og:url" content="${esc(canonical)}">
<meta property="og:site_name" content="${esc(SITE.name)}">
<meta property="og:image" content="${esc(shareImage)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(shareImage)}">
<link rel="icon" type="image/png" href="assets/logo.png">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="${base}feed.xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
${adsLive() ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.client)}" crossorigin="anonymous"></script>` : ""}
${siteJsonLd()}
${jsonLd}
<style>${MAG_CSS}${MAG_PAGE_CSS}${HEADER_CSS}${css}</style>
</head>
<body>
${analyticsBody()}
${magHeader({ base, active })}
<div class="wrap">${ad("header", "ad-header", "Header · responsive leaderboard")}</div>
${body}
<footer class="foot-site"><div class="wrap">${footerLinks(base)} · © ${new Date(updated).getUTCFullYear()} ${esc(SITE.name)}</div></footer>
${adsLive() ? AD_JS : ""}
</body>
</html>`;
}
