import { SITE, ADS, EMIRATES, CATEGORIES } from "../config.mjs";
import { themeHead } from "./themes.mjs";

export const esc = (s = "") => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
export const safeUrl = (u = "") => (/^https?:\/\//i.test(u) ? u : "#");

// ── Ads ───────────────────────────────────────────────────────
export const adsLive = () => /^ca-pub-\d{10,20}$/.test(ADS.client);

// Live: an <ins> that the page script activates when it scrolls into view.
// It only gets the "adsbygoogle" class at that moment, because AdSense fills
// the first unfilled ins.adsbygoogle in the document.
// Preview (no publisher ID yet): a labelled placeholder box.
export function ad(name, cls, label) {
  if (!adsLive()) return `<div class="ad ${cls}" aria-hidden="true"><div class="ad-ph">Ad slot · ${label}</div></div>`;
  const slot = ADS.slots[name];
  if (!slot) return "";
  const fmt =
    name === "inFeed"
      ? `data-ad-format="fluid"${ADS.slots.inFeedLayoutKey ? ` data-ad-layout-key="${esc(ADS.slots.inFeedLayoutKey)}"` : ""}`
      : name === "sticky"
        ? `data-ad-format="vertical"`
        : `data-ad-format="auto" data-full-width-responsive="true"`;
  return `<div class="ad ${cls}"><span class="ad-label">Advertisement</span><ins class="ad-ins" style="display:block" data-ad-client="${esc(ADS.client)}" data-ad-slot="${esc(slot)}" ${fmt}></ins></div>`;
}

export const fmt = (iso, opts) => new Intl.DateTimeFormat("en-GB", { timeZone: SITE.timezone, ...opts }).format(new Date(iso));
const dayKey = (iso) => fmt(iso, { year: "numeric", month: "2-digit", day: "2-digit" });
export const timeOf = (iso) => fmt(iso, { hour: "2-digit", minute: "2-digit", hour12: false });

function dayLabel(iso, now) {
  const k = dayKey(iso);
  if (k === dayKey(now)) return "Today";
  if (k === dayKey(new Date(Date.parse(now) - 864e5).toISOString())) return "Yesterday";
  return fmt(iso, { weekday: "long", day: "numeric", month: "long" });
}

const dataAttrs = (i) =>
  `data-em="${esc(i.emirates.join("|"))}" data-cat="${esc(i.categories.join("|"))}" data-q="${esc((i.title + " " + i.summary + " " + i.source).toLowerCase())}"`;

const tags = (i) =>
  [...i.categories.slice(0, 2), ...i.emirates.slice(0, 1)]
    .map((t) => `<span class="tag">${esc(t)}</span>`)
    .join("");

const meta = (i) =>
  `<div class="meta"><span class="src">${esc(i.source)}</span><span class="dot">·</span><time datetime="${i.date}">${timeOf(i.date)}</time></div>`;

const img = (i, cls) =>
  i.image
    ? `<div class="${cls}"><img src="${esc(safeUrl(i.image))}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentNode.remove()"></div>`
    : "";

const leadCard = (i) => `
  <article class="lead" ${dataAttrs(i)}>
    ${img(i, "lead-img")}
    <div class="lead-body">
      <div class="kicker">${esc(i.categories[0] || "Latest")}</div>
      <h2><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener">${esc(i.title)}</a></h2>
      ${i.summary ? `<p>${esc(i.summary)}</p>` : ""}
      ${meta(i)}
    </div>
  </article>`;

const sideCard = (i) => `
  <article class="side" ${dataAttrs(i)}>
    <div class="kicker">${esc(i.categories[0] || "Latest")}</div>
    <h3><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener">${esc(i.title)}</a></h3>
    ${meta(i)}
  </article>`;

const row = (i) => `
    <article class="row" ${dataAttrs(i)}>
      <time class="t" datetime="${i.date}">${timeOf(i.date)}</time>
      <div class="row-body">
        <h3><a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener">${esc(i.title)}</a></h3>
        ${i.summary ? `<p>${esc(i.summary)}</p>` : ""}
        <div class="row-foot"><span class="src">${esc(i.source)}</span>${tags(i)}</div>
      </div>
      ${img(i, "thumb")}
    </article>`;

function countBy(items, fn) {
  const m = new Map();
  for (const i of items) for (const k of fn(i)) m.set(k, (m.get(k) || 0) + 1);
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}

// Applies the reader's saved light/dark choice before first paint.
export const THEME_BOOT = `<script>try{var t=localStorage.getItem("theme");if(t)document.documentElement.dataset.theme=t}catch(e){}</script>`;
const TOGGLE_JS = "var r=document.documentElement,d=r.dataset.theme||(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'),n=d==='dark'?'light':'dark';r.dataset.theme=n;try{localStorage.setItem('theme',n)}catch(e){}";

export function sectionNav(active, base = "") {
  const tab = (key, href, label) => `<a href="${base}${href}"${key === active ? ' aria-current="page"' : ""}>${label}</a>`;
  return `<nav class="sections" aria-label="Sections">${tab("news", "./", "Latest news")}${tab("launches", "launches/", "New launches")}<button class="mode" type="button" onclick="${TOGGLE_JS}" aria-label="Switch light or dark mode" title="Light / dark"><svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M12 3a9 9 0 1 0 9 9 7 7 0 0 1-9-9z"/></svg></button></nav>`;
}

// ── Market pulse: built at build time from the archive (single-hue charts, hover tooltips) ──
function pulse(items, updated) {
  const now = Date.parse(updated);
  const days = [];
  for (let d = 13; d >= 0; d--) {
    const iso = new Date(now - d * 864e5).toISOString();
    days.push({ key: dayKey(iso), label: fmt(iso, { weekday: "short", day: "numeric", month: "short" }), n: 0 });
  }
  const byKey = new Map(days.map((d) => [d.key, d]));
  for (const i of items) { const d = byKey.get(dayKey(i.date)); if (d) d.n++; }
  const today = days.at(-1).n;
  const prev7 = days.slice(-8, -1), avg = prev7.reduce((a, d) => a + d.n, 0) / 7;
  const delta = avg ? Math.round(((today - avg) / avg) * 100) : 0;
  const max = Math.max(1, ...days.map((d) => d.n));

  // Vertical bars: 14 columns, 2px gaps, 4px rounded tops anchored to the baseline.
  const W = 280, H = 96, gap = 2, bw = (W - gap * 13) / 14;
  const bars = days.map((d, k) => {
    const h = Math.max(d.n ? 3 : 0, Math.round((d.n / max) * (H - 4)));
    const x = +(k * (bw + gap)).toFixed(1), y = H - h;
    const path = h ? `M${x},${H}V${y + 4}q0,-4 4,-4h${(bw - 8).toFixed(1)}q4,0 4,4V${H}z` : "";
    return `<g class="hb" data-tip="${esc(d.label)}: ${d.n} ${d.n === 1 ? "story" : "stories"}" tabindex="0" aria-label="${esc(d.label)}: ${d.n} ${d.n === 1 ? "story" : "stories"}">
      <rect x="${x}" y="0" width="${bw.toFixed(1)}" height="${H}" fill="transparent"/>${path ? `<path d="${path}" class="${k === 13 ? "bar now" : "bar"}"/>` : ""}</g>`;
  }).join("");

  // Emirate share, last 7 days (one hue; each bar carries its own label + value).
  const week = items.filter((i) => now - Date.parse(i.date) < 7 * 864e5);
  const em = countBy(week, (i) => i.emirates).slice(0, 5);
  const emMax = Math.max(1, ...em.map(([, v]) => v));
  const topics = countBy(week, (i) => i.categories).slice(0, 6);

  return `<section class="wrap pulse" id="pulse" aria-label="Market pulse">
  <h2 class="sec">Market pulse</h2>
  <div class="pgrid">
    <div class="tile reveal">
      <div class="tl">Stories today</div>
      <div class="hero"><span class="count" data-to="${today}">${today}</span>${avg ? `<span class="delta ${delta >= 0 ? "up" : "down"}">${delta >= 0 ? "▲" : "▼"} ${Math.abs(delta)}%</span>` : ""}</div>
      <div class="tn">vs ${avg.toFixed(1)} a day over the past week</div>
    </div>
    <div class="tile reveal">
      <div class="tl">Coverage · last 14 days</div>
      <div class="chart"><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Stories per day over the last 14 days">${bars}</svg><div class="tip" hidden></div></div>
      <div class="axis"><span>${esc(days[0].label)}</span><span>Today</span></div>
    </div>
    <div class="tile reveal">
      <div class="tl">Most covered · 7 days</div>
      <ul class="hbars">${em.map(([k, v]) => `<li><span class="hl">${esc(k)}</span><span class="htrack"><span class="fill" style="--w:${Math.round((v / emMax) * 100)}%"></span></span><b>${v}</b></li>`).join("")}</ul>
      <div class="topics">${topics.map(([k, v]) => `<button class="tchip" data-cat="${esc(k)}" type="button">${esc(k)} <b>${v}</b></button>`).join("")}</div>
    </div>
  </div>
</section>`;
}

// Footer links on every page: AdSense reviewers look for these.
export const footerLinks = (base = "") =>
  ["about.html|About", "editorial-policy.html|Editorial policy", "contact.html|Contact", "privacy.html|Privacy &amp; cookies"]
    .map((l) => { const [href, label] = l.split("|"); return `<a href="${base}${href}">${label}</a>`; })
    .join(" · ");

export const LAUNCH_CSS = `
.mast-sm{padding:18px 0 14px}
.brand{display:inline-block;font:600 clamp(26px,4vw,38px)/1 var(--head);letter-spacing:-.02em;margin:10px 0 2px;color:var(--ink)}
.brand span{color:var(--accent)}
.page-head{padding-top:26px;padding-bottom:6px}
.crumbs{font-size:13px;color:var(--ink3)}
.crumbs a{color:var(--accent)}
.page-head h1{font:600 clamp(28px,4.4vw,44px)/1.1 var(--head);margin:8px 0 10px;letter-spacing:-.015em}
.page-head .dek{font-size:17px;color:var(--ink2);max-width:760px;margin:0}
.page-head .meta{margin-top:12px}
.lgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(290px,1fr));gap:16px;padding:20px 0}
.lcard{background:var(--paper);border:1px solid var(--rule);border-radius:8px;padding:18px;display:flex;flex-direction:column;gap:8px}
.lcard h2{font:600 21px/1.2 var(--head);margin:0}
.lcard .where{font-size:13px;color:var(--ink3)}
.lcard p{margin:0;color:var(--ink2);font-size:14.5px}
.facts-mini{display:flex;flex-wrap:wrap;gap:6px}
.facts-mini span{font-size:12px;background:var(--chip);color:var(--ink2);padding:3px 8px;border-radius:3px}
.lcard .when{margin-top:auto;padding-top:6px;font-size:12.5px;color:var(--ink3)}
.facts{width:100%;border-collapse:collapse;margin:8px 0 26px;font-size:14.5px}
.facts th{text-align:left;font-weight:500;color:var(--ink3);width:38%;padding:9px 12px 9px 0;border-bottom:1px solid var(--rule);vertical-align:top}
.facts td{padding:9px 0;border-bottom:1px solid var(--rule)}
.body p{font-size:17px;line-height:1.7;margin:0 0 18px;max-width:700px}
.disclose{font-size:13px;color:var(--ink2);background:var(--chip);padding:12px 14px;border-radius:6px;margin:4px 0 28px;max-width:700px}
h2.sec{font:600 13px var(--body);letter-spacing:.1em;text-transform:uppercase;border-bottom:2px solid var(--ink);padding-bottom:8px;margin:30px 0 6px}
.srcs{list-style:none;padding:0;margin:0}
.srcs li{padding:10px 0;border-bottom:1px solid var(--rule)}
.srcs a{font-weight:500}
.srcs span{display:block;font-size:12.5px;color:var(--ink3);margin-top:2px}
.empty-state{padding:48px 20px;text-align:center;color:var(--ink3);border:1px dashed var(--rule);border-radius:8px;margin:24px 0}
`;

// Shared by every page type (news, launches, project pages).
export const BASE_CSS = `*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.55 var(--body);-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
a:hover{color:var(--accent)}
.wrap{max-width:1180px;margin:0 auto;padding:0 20px}
header.mast{border-bottom:3px double var(--rule);padding:28px 0 18px;text-align:center}
.dateline{display:flex;justify-content:space-between;gap:12px;font-size:12px;color:var(--ink3);text-transform:uppercase;letter-spacing:.08em}
.live{display:inline-flex;align-items:center;gap:6px}
.live::before{content:"";width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
h1{font:600 clamp(34px,6vw,58px)/1 var(--head);margin:14px 0 6px;letter-spacing:-.02em}
h1 span{color:var(--accent)}
.tagline{color:var(--ink2);margin:0}
.stats{display:flex;justify-content:center;gap:22px;margin-top:14px;font-size:13px;color:var(--ink2)}
.stats b{color:var(--ink);font-weight:600}
.kicker{font-size:11px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--gold);margin-bottom:6px}
.meta{font-size:12.5px;color:var(--ink3);margin-top:10px}
.meta .src,.row-foot .src{color:var(--ink2);font-weight:500}
.dot{margin:0 6px}
.top{display:grid;grid-template-columns:1.6fr 1fr;gap:28px;padding:28px 0;border-bottom:1px solid var(--rule)}
.lead-img{aspect-ratio:16/9;overflow:hidden;border-radius:4px;margin-bottom:16px;background:var(--chip)}
.lead-img img,.thumb img{width:100%;height:100%;object-fit:cover;display:block}
.lead h2{font:600 clamp(24px,3.2vw,34px)/1.15 var(--head);margin:0 0 10px;letter-spacing:-.01em}
.lead p{color:var(--ink2);margin:0;font-size:16px}
.sides{display:flex;flex-direction:column}
.side{padding:14px 0;border-top:1px solid var(--rule)}
.side:first-child{border-top:0;padding-top:0}
.side h3{font:500 19px/1.25 var(--head);margin:0}
.bar{position:sticky;top:0;z-index:5;background:color-mix(in srgb,var(--bg) 92%,transparent);backdrop-filter:blur(8px);border-bottom:1px solid var(--rule);padding:12px 0}
.bar .wrap{display:flex;flex-wrap:wrap;gap:8px;align-items:center}
.chips{display:flex;gap:6px;overflow-x:auto;scrollbar-width:none;max-width:100%}
.chips::-webkit-scrollbar{display:none}
.sep{width:1px;height:22px;background:var(--rule);margin:0 4px}
.chip{flex:none;font:500 13px var(--body);border:1px solid transparent;background:var(--chip);color:var(--ink2);padding:6px 12px;border-radius:var(--pill);cursor:pointer}
.chip:hover{color:var(--ink)}
.chip[aria-pressed="true"]{background:var(--accent);color:var(--paper)}
.search{margin-left:auto;flex:1 1 200px;max-width:280px;font:14px var(--body);padding:7px 12px;border-radius:var(--pill);border:1px solid var(--rule);background:var(--paper);color:var(--ink)}
.search:focus{outline:2px solid var(--accent);outline-offset:1px}
main.grid{display:grid;grid-template-columns:1fr 280px;gap:40px;padding:24px 0 60px}
.day{font:600 13px var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--ink);border-bottom:2px solid var(--ink);padding:18px 0 8px;margin:0}
.row{display:grid;grid-template-columns:52px 1fr auto;gap:16px;padding:18px 0;border-bottom:1px solid var(--rule)}
.row .t{font-size:13px;color:var(--ink3);padding-top:3px;font-variant-numeric:tabular-nums}
.row h3{font:500 20px/1.3 var(--head);margin:0}
.row p{margin:6px 0 0;color:var(--ink2);font-size:14.5px}
.row-foot{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-top:8px;font-size:12.5px;color:var(--ink3)}
.tag{background:var(--accent-soft);color:var(--accent);padding:1px 8px;border-radius:3px;font-size:11.5px;font-weight:500}
.thumb{width:120px;height:80px;border-radius:4px;overflow:hidden;background:var(--chip)}
.empty{padding:40px 0;text-align:center;color:var(--ink3);display:none}
.more{display:block;margin:28px auto 0;font:500 14px var(--body);padding:10px 22px;border-radius:var(--pill);border:1px solid var(--ink);background:transparent;color:var(--ink);cursor:pointer}
.more:hover{background:var(--ink);color:var(--bg)}
aside h4{font:600 12px var(--body);letter-spacing:.1em;text-transform:uppercase;margin:18px 0 10px;padding-bottom:8px;border-bottom:2px solid var(--ink)}
aside h4:first-child{margin-top:18px}
aside ol{list-style:none;margin:0 0 24px;padding:0;font-size:14px}
aside li{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--rule);color:var(--ink2)}
aside li b{color:var(--ink);font-weight:500;font-variant-numeric:tabular-nums}
.note{font-size:13px;color:var(--ink3);line-height:1.5}
.note a{color:var(--accent)}
footer{border-top:3px double var(--rule);padding:22px 0 40px;font-size:13px;color:var(--ink3);text-align:center}
.hide{display:none!important}
.ad{display:flex;flex-direction:column;align-items:center;justify-content:center}
.ad-label{align-self:stretch;font-size:10px;letter-spacing:.12em;text-transform:uppercase;color:var(--ink3);text-align:center;margin-bottom:4px}
.ad ins{width:100%}
.ad-ph{width:100%;height:100%;display:flex;align-items:center;justify-content:center;border:1px dashed var(--ink3);border-radius:4px;color:var(--ink3);font-size:12px;letter-spacing:.06em;text-transform:uppercase;background:repeating-linear-gradient(45deg,transparent 0 10px,var(--chip) 10px 20px)}
.ad-header{min-height:110px;margin:18px auto 0}
.ad-header .ad-ph{height:90px;max-width:728px}
.ad-feed{min-height:130px;padding:16px 0;border-bottom:1px solid var(--rule)}
.ad-feed .ad-ph{height:110px}
.ad-side{min-height:270px;margin-top:18px}
.ad-side .ad-ph{width:300px;height:250px;max-width:100%}
.ad-sticky{position:sticky;top:76px;min-height:620px;margin-top:8px}
.ad-sticky .ad-ph{width:300px;height:600px;max-width:100%}
#fresh{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:9;font:500 14px var(--body);padding:10px 18px;border-radius:var(--pill);border:0;background:var(--accent);color:var(--paper);box-shadow:0 6px 20px rgba(0,0,0,.18);cursor:pointer}
@media (max-width:900px){.ad-sticky{display:none}}
@media (max-width:900px){.top{grid-template-columns:1fr}main.grid{grid-template-columns:1fr}aside{border-top:3px double var(--rule)}}
.sections{display:flex;justify-content:center;flex-wrap:wrap;gap:6px;margin-top:16px;align-items:center}
.sections .mode{display:grid;place-items:center;width:31px;height:31px;border-radius:50%;border:1px solid var(--rule);background:none;color:var(--ink2);cursor:pointer;transition:transform .4s,color .2s}
.sections .mode:hover{color:var(--ink);transform:rotate(-25deg)}
/* progress bar + ticker */
#prog{position:fixed;top:0;left:0;height:3px;width:100%;transform-origin:0 50%;transform:scaleX(0);background:var(--accent);z-index:20}
.ticker{border-bottom:1px solid var(--rule);background:var(--paper);overflow:hidden}
.ticker .wrap{display:flex;align-items:center;gap:14px;height:40px}
.ticker .lbl{flex:none;display:flex;align-items:center;gap:7px;font:600 11px var(--body);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}
.ticker .lbl i{width:8px;height:8px;border-radius:50%;background:var(--accent);animation:pulse 1.6s infinite}
.ticker .vp{overflow:hidden;flex:1;min-width:0;mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}
.ticker .track{display:flex;gap:42px;width:max-content;animation:tick var(--dur,90s) linear infinite}
.ticker:hover .track,.ticker:focus-within .track{animation-play-state:paused}
.ticker a{white-space:nowrap;font-size:13.5px;color:var(--ink)}
.ticker a span{color:var(--ink3);margin-right:8px;font-variant-numeric:tabular-nums}
@keyframes tick{to{transform:translateX(-50%)}}
@keyframes pulse{0%{box-shadow:0 0 0 0 var(--accent)}70%{box-shadow:0 0 0 7px transparent}100%{box-shadow:0 0 0 0 transparent}}
/* market pulse */
.pulse{margin-top:30px}
.pgrid{display:grid;grid-template-columns:1fr 1.4fr 1.4fr;gap:16px}
.tile{background:var(--paper);border:1px solid var(--rule);border-radius:12px;padding:18px 20px;transition:transform .25s,box-shadow .25s}
.tile:hover{transform:translateY(-2px);box-shadow:0 10px 28px rgba(0,0,0,.08)}
.tl{font:600 11px var(--body);letter-spacing:.09em;text-transform:uppercase;color:var(--ink3);margin-bottom:12px}
.hero{display:flex;align-items:baseline;gap:12px}
.hero .count{font:600 54px/1 var(--head);color:var(--ink);font-variant-numeric:tabular-nums}
.delta{font:600 13px var(--body);padding:3px 8px;border-radius:var(--pill);background:var(--chip);color:var(--ink2)}
.tn{margin-top:10px;font-size:13px;color:var(--ink2)}
.chart{position:relative}
.chart svg{width:100%;height:96px;display:block;overflow:visible}
.chart .bar{fill:var(--accent);opacity:.45;transition:opacity .15s}
.chart .bar.now,.chart .hb:hover .bar,.chart .hb:focus .bar{opacity:1}
.chart .hb{cursor:default;outline:none}
.tip{position:absolute;top:-34px;transform:translateX(-50%);white-space:nowrap;font:500 12px var(--body);background:var(--ink);color:var(--bg);padding:5px 9px;border-radius:6px;pointer-events:none}
.axis{display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--ink3);border-top:1px solid var(--rule);padding-top:5px}
.hbars{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.hbars li{display:grid;grid-template-columns:96px 1fr 30px;align-items:center;gap:10px;font-size:13px;color:var(--ink2)}
.hbars b{color:var(--ink);text-align:right;font-variant-numeric:tabular-nums}
.htrack{height:8px;background:var(--chip);border-radius:4px;overflow:hidden}
.fill{display:block;height:100%;width:0;background:var(--accent);border-radius:0 4px 4px 0;transition:width 1s cubic-bezier(.2,.8,.2,1)}
.tile.in .fill{width:var(--w)}
.topics{display:flex;flex-wrap:wrap;gap:6px;margin-top:14px}
.tchip{font:500 12px var(--body);padding:4px 10px;border-radius:var(--pill);border:1px solid var(--rule);background:none;color:var(--ink2);cursor:pointer}
.tchip:hover{border-color:var(--accent);color:var(--accent)}
.tchip b{color:var(--ink);font-weight:600;margin-left:2px}
/* motion */
.reveal{opacity:0;transform:translateY(14px);transition:opacity .6s ease,transform .6s ease}
.reveal.in{opacity:1;transform:none}
.row,.lcard,.side{transition:background .2s,transform .2s}
.lcard:hover{transform:translateY(-3px)}
.new-badge{display:inline-block;font:700 10px var(--body);letter-spacing:.08em;color:var(--paper);background:var(--accent);border-radius:4px;padding:2px 6px;margin-right:8px;vertical-align:3px}
.since{color:var(--accent);font-weight:600}
#totop{position:fixed;right:20px;bottom:20px;width:42px;height:42px;border-radius:50%;border:1px solid var(--rule);background:var(--paper);color:var(--ink);cursor:pointer;opacity:0;pointer-events:none;transition:opacity .3s,transform .3s;transform:translateY(10px);z-index:9}
#totop.on{opacity:1;pointer-events:auto;transform:none}
@media (max-width:900px){.pgrid{grid-template-columns:1fr}}
@media (prefers-reduced-motion:reduce){.ticker .track{animation:none}.ticker .vp{overflow-x:auto;scrollbar-width:none}.ticker .vp::-webkit-scrollbar{display:none}.ticker a[aria-hidden]{display:none}.reveal{opacity:1;transform:none;transition:none}.fill{transition:none}.ticker .lbl i{animation:none}}
.sections a{font:600 12px var(--body);letter-spacing:.08em;text-transform:uppercase;padding:7px 14px;border-radius:var(--pill);color:var(--ink2);border:1px solid var(--rule)}
.sections a:hover{color:var(--ink);border-color:var(--ink3)}
.sections a[aria-current="page"]{background:var(--ink);color:var(--bg);border-color:var(--ink)}
aside ol.ll li{display:block}
aside ol.ll a{color:var(--ink);font-weight:500}
aside ol.ll span{display:block;font-size:12.5px;color:var(--ink3);margin-top:2px}
aside .all{font-size:13px;color:var(--accent);font-weight:500}
@media (max-width:600px){.wrap{padding:0 16px}.dateline{flex-direction:column;align-items:center;gap:4px}.row{grid-template-columns:1fr;gap:4px}.row .t{padding:0}.thumb{display:none}.search{max-width:none;margin-left:0}.sep{display:none}.stats{gap:14px;flex-wrap:wrap}}`;

export function renderPage(items, updated, theme = SITE.theme, launches = []) {
  const th = themeHead(theme);
  // Lead = newest story with an image from the last 24h, else newest story.
  const recent = items.filter((i) => Date.parse(updated) - Date.parse(i.date) < 864e5);
  const lead = recent.find((i) => i.image && i.summary) || items[0];
  const sides = items.filter((i) => i !== lead).slice(0, 4);

  const groups = [];
  for (const i of items) {
    const label = dayLabel(i.date, updated);
    if (!groups.length || groups.at(-1).label !== label) groups.push({ label, items: [] });
    groups.at(-1).items.push(i);
  }

  // In-feed ad after every Nth headline, capped per page.
  let n = 0, feedAds = 0;
  const rowWithAd = (i) => {
    n++;
    const withAd = n % ADS.inFeedEvery === 0 && feedAds < ADS.inFeedMax;
    if (withAd) feedAds++;
    return row(i) + (withAd ? ad("inFeed", "ad-feed", "In-feed · native") : "");
  };

  const last24 = recent.length;
  const sources = countBy(items, (i) => [i.source]).slice(0, 12);
  const topics = countBy(recent.length > 10 ? recent : items, (i) => i.categories);
  const chip = (group, name) => `<button class="chip" data-group="${group}" data-val="${esc(name)}" aria-pressed="false">${esc(name)}</button>`;

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(SITE.name)}: Dubai &amp; UAE Real Estate News</title>
<meta name="description" content="${esc(SITE.tagline)}. Dubai, Abu Dhabi, Sharjah and Northern Emirates property headlines from leading publishers.">
<link rel="alternate" type="application/rss+xml" title="${esc(SITE.name)}" href="feed.xml">
${THEME_BOOT}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${esc(th.fontsHref)}" rel="stylesheet">
${adsLive() ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.client)}" crossorigin="anonymous"></script>` : ""}
<style>
${th.css}
${BASE_CSS}
${LAUNCH_CSS}
${th.extra}
</style>
</head>
<body>
<div id="prog" aria-hidden="true"></div>
<header class="mast"><div class="wrap">
  <div class="dateline"><span>${fmt(updated, { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</span><span class="live"><span id="since"></span>Updated <time id="upd" datetime="${updated}">${timeOf(updated)} GST</time></span></div>
  <h1>${esc(SITE.name).replace(/(\S+)$/, "<span>$1</span>")}</h1>
  <p class="tagline">${esc(SITE.tagline)}</p>
  ${sectionNav("news")}
  <div class="stats"><span><b>${last24}</b> stories in 24h</span><span><b>${items.length}</b> in archive</span><span><b>${new Set(items.map((i) => i.source)).size}</b> publishers</span></div>
</div></header>

<div class="ticker" aria-label="Latest headlines"><div class="wrap"><span class="lbl"><i></i>Live</span><div class="vp"><div class="track" style="--dur:${Math.max(40, items.slice(0, 12).length * 9)}s">${[0, 1].map((dup) => items.slice(0, 12).map((i) => `<a href="${esc(safeUrl(i.link))}" target="_blank" rel="noopener"${dup ? ' tabindex="-1" aria-hidden="true"' : ""}><span>${timeOf(i.date)}</span>${esc(i.title)}</a>`).join("")).join("")}</div></div></div></div>

<div class="wrap">${ad("header", "ad-header", "Header · responsive leaderboard")}</div>

<section class="wrap top" id="top">
  ${lead ? leadCard(lead) : ""}
  <div class="sides">${sides.map(sideCard).join("")}</div>
</section>

${pulse(items, updated)}

${launches.length ? `<section class="wrap" id="launch-strip">
  <h2 class="sec">New launches</h2>
  <div class="lgrid">${[...launches].sort((a, b) => !!b.article - !!a.article || b.firstSeen.localeCompare(a.firstSeen)).slice(0, 4).map((l) => `
    <article class="lcard">
      <div class="kicker">${esc(l.developer || "New launch")}</div>
      <h2><a href="launches/${esc(l.slug)}.html">${esc(l.project)}</a></h2>
      ${l.area || l.emirate ? `<div class="where">${esc([l.area, l.emirate].filter((v, i, a) => v && a.indexOf(v) === i).join(", "))}</div>` : ""}
      ${l.article?.summary ? `<p>${esc(l.article.summary)}</p>` : ""}
    </article>`).join("")}</div>
  <p><a class="all" href="launches/">All new launches →</a></p>
</section>` : ""}

<nav class="bar" aria-label="Filters"><div class="wrap">
  <div class="chips">${chip("em", "All emirates").replace('aria-pressed="false"', 'aria-pressed="true"').replace('data-val="All emirates"', 'data-val=""')}${EMIRATES.slice(0, 5).map(([n]) => chip("em", n)).join("")}</div>
  <span class="sep"></span>
  <div class="chips">${CATEGORIES.map(([n]) => chip("cat", n)).join("")}</div>
  <input class="search" id="q" type="search" placeholder="Search headlines…" aria-label="Search headlines">
</div></nav>

<main class="wrap grid">
  <div id="stream">
    ${groups.map((g) => `<section class="grp"><h2 class="day">${esc(g.label)}</h2>${g.items.map(rowWithAd).join("")}</section>`).join("\n")}
    <p class="empty" id="empty">No stories match these filters.</p>
    <button class="more" id="more">Show more stories</button>
  </div>
  <aside>
    ${ad("sidebar", "ad-side", "Sidebar · 300×250")}
    ${launches.length ? `<h4>New launches</h4>
    <ol class="ll">${launches.slice(0, 6).map((l) => `<li><a href="launches/${esc(l.slug)}.html">${esc(l.project)}</a><span>${esc([l.developer, l.area || l.emirate].filter(Boolean).join(" · "))}</span></li>`).join("")}</ol>
    <p><a class="all" href="launches/">All new launches →</a></p>` : ""}
    <h4>Trending topics · 24h</h4>
    <ol>${topics.map(([k, v]) => `<li>${esc(k)}<b>${v}</b></li>`).join("")}</ol>
    <h4>Top publishers</h4>
    <ol>${sources.map(([k, v]) => `<li>${esc(k)}<b>${v}</b></li>`).join("")}</ol>
    <h4>About</h4>
    <p class="note">Headlines are gathered automatically every hour from UAE and regional publishers and link to the original articles. Subscribe via <a href="feed.xml">RSS</a> or use the <a href="news.json">JSON feed</a>.</p>
    ${ad("sticky", "ad-sticky", "Sticky sidebar · 300×600")}
  </aside>
</main>

<footer><div class="wrap">© ${new Date(updated).getUTCFullYear()} ${esc(SITE.name)} · Headlines link to and belong to their publishers. · ${footerLinks()}</div></footer>
<button id="fresh" class="hide" type="button">New stories available · Refresh</button>
<button id="totop" type="button" aria-label="Back to top">↑</button>

<script>
(() => {
  const PAGE = 60;
  const rows = [...document.querySelectorAll("#stream .row")];
  const groups = [...document.querySelectorAll("#stream .grp")];
  const state = { em: "", cat: "", q: "", limit: PAGE };
  const more = document.getElementById("more"), empty = document.getElementById("empty");
  const feedAds = [...document.querySelectorAll("#stream .ad-feed")];

  // Lazy ads: request an ad only when its slot is about to scroll into view
  // and is actually laid out (never into a hidden slot).
  const pending = new Set(document.querySelectorAll("ins.ad-ins"));
  const fill = (ins) => {
    if (!pending.has(ins) || !ins.offsetWidth) return;
    pending.delete(ins);
    ins.classList.add("adsbygoogle");
    try { (window.adsbygoogle = window.adsbygoogle || []).push({}); } catch (e) {}
  };
  const io = "IntersectionObserver" in window
    ? new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && fill(e.target)), { rootMargin: "400px 0px" })
    : null;
  function observeAds() {
    for (const ins of pending) io ? (io.unobserve(ins), io.observe(ins)) : fill(ins);
  }

  function apply() {
    let shown = 0, matched = 0;
    for (const r of rows) {
      const ok = (!state.em || r.dataset.em.split("|").includes(state.em)) &&
                 (!state.cat || r.dataset.cat.split("|").includes(state.cat)) &&
                 (!state.q || r.dataset.q.includes(state.q));
      if (ok) matched++;
      const vis = ok && shown < state.limit;
      if (vis) shown++;
      r.classList.toggle("hide", !vis);
    }
    // An in-feed ad shows only when the headline above it is visible.
    for (const a of feedAds) a.classList.toggle("hide", a.previousElementSibling.classList.contains("hide"));
    for (const g of groups) g.classList.toggle("hide", !g.querySelector(".row:not(.hide)"));
    observeAds();
    more.classList.toggle("hide", matched <= shown);
    empty.style.display = matched ? "none" : "block";
    for (const id of ["top", "launch-strip", "pulse"]) document.getElementById(id)?.classList.toggle("hide", !!(state.em || state.cat || state.q));
  }

  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => {
    const g = c.dataset.group, v = c.dataset.val;
    state[g] = state[g] === v ? "" : v;
    document.querySelectorAll('.chip[data-group="' + g + '"]').forEach((o) =>
      o.setAttribute("aria-pressed", String(o.dataset.val === state[g] || (g === "em" && !state[g] && o.dataset.val === ""))));
    state.limit = PAGE; apply();
  }));
  let tmr;
  document.getElementById("q").addEventListener("input", (e) => {
    clearTimeout(tmr);
    tmr = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); state.limit = PAGE; apply(); }, 120);
  });
  more.addEventListener("click", () => { state.limit += PAGE; apply(); });

  // "Updated 12 min ago"
  const upd = document.getElementById("upd");
  const rel = () => {
    const m = Math.round((Date.now() - Date.parse(upd.getAttribute("datetime"))) / 60000);
    upd.textContent = m < 1 ? "just now" : m < 60 ? m + " min ago" : Math.round(m / 60) + " h ago";
  };
  rel(); setInterval(rel, 60000);
  // Check for a newer hourly build; let the reader choose to refresh.
  // (AdSense forbids reloading pages/ads without the user's action.)
  const fresh = document.getElementById("fresh");
  fresh.addEventListener("click", () => location.reload());
  const check = () => fetch("news.json", { cache: "no-store" }).then((r) => r.json()).then((d) => {
    if (!d.updated || d.updated === upd.getAttribute("datetime")) return;
    const n = (d.items || []).filter((i) => i.date > upd.getAttribute("datetime")).length;
    fresh.textContent = (n ? n + " new " + (n === 1 ? "story" : "stories") : "New stories available") + " · Refresh";
    fresh.classList.remove("hide");
  }).catch(() => {});

  // Live relative times on today's headlines ("25 min ago")
  const times = [...document.querySelectorAll("#stream .t, .meta time")];
  const ago = () => times.forEach((t) => {
    const m = (Date.now() - Date.parse(t.getAttribute("datetime"))) / 60000;
    if (!t.dataset.clock) t.dataset.clock = t.textContent;
    t.textContent = m < 1 ? "now" : m < 60 ? Math.round(m) + "m ago" : m < 12 * 60 ? Math.round(m / 60) + "h ago" : t.dataset.clock;
    t.title = t.dataset.clock + " GST";
  });
  ago(); setInterval(ago, 60000);

  // "New since your last visit"
  try {
    const last = localStorage.getItem("lastVisit");
    if (last) {
      let n = 0;
      for (const r of rows) {
        const t = r.querySelector("time")?.getAttribute("datetime");
        if (t && t > last) { n++; r.querySelector("h3")?.insertAdjacentHTML("afterbegin", '<span class="new-badge">NEW</span>'); }
      }
      if (n) document.getElementById("since").innerHTML = '<span class="since">' + n + " new since your last visit</span> · ";
    }
    localStorage.setItem("lastVisit", upd.getAttribute("datetime"));
  } catch (e) {}

  // Pulse chart tooltip
  const chart = document.querySelector(".chart");
  if (chart) {
    const tip = chart.querySelector(".tip");
    const show = (g) => {
      const b = g.getBoundingClientRect(), c = chart.getBoundingClientRect();
      tip.textContent = g.dataset.tip; tip.hidden = false;
      tip.style.left = Math.min(c.width - 60, Math.max(60, b.left - c.left + b.width / 2)) + "px";
    };
    chart.querySelectorAll(".hb").forEach((g) => {
      g.addEventListener("mouseenter", () => show(g)); g.addEventListener("focus", () => show(g));
      g.addEventListener("mouseleave", () => (tip.hidden = true)); g.addEventListener("blur", () => (tip.hidden = true));
    });
  }
  // Topic chips in the pulse panel filter the feed
  document.querySelectorAll(".tchip").forEach((b) => b.addEventListener("click", () => {
    document.querySelector('.chip[data-group="cat"][data-val="' + CSS.escape(b.dataset.cat) + '"]')?.click();
    document.querySelector(".bar").scrollIntoView({ behavior: "smooth" });
  }));

  // Reveal on scroll + count-up
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const countUp = (el) => {
    const to = +el.dataset.to; if (still || !to) return;
    const t0 = performance.now();
    const step = (t) => { const p = Math.min(1, (t - t0) / 900); el.textContent = Math.round(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  document.querySelectorAll(".lcard, .side").forEach((el) => el.classList.add("reveal"));
  const ro = "IntersectionObserver" in window ? new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in"); ro.unobserve(e.target);
    e.target.querySelectorAll(".count").forEach(countUp);
  }), { threshold: 0.15 }) : null;
  document.querySelectorAll(".reveal").forEach((el) => ro ? ro.observe(el) : el.classList.add("in"));

  // Reading progress + back to top + "/" to search
  const prog = document.getElementById("prog"), top = document.getElementById("totop");
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    prog.style.transform = "scaleX(" + (h > 0 ? scrollY / h : 0) + ")";
    top.classList.toggle("on", scrollY > 900);
  };
  addEventListener("scroll", onScroll, { passive: true }); onScroll();
  top.addEventListener("click", () => scrollTo({ top: 0, behavior: still ? "auto" : "smooth" }));
  addEventListener("keydown", (e) => {
    if (e.key === "/" && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); document.getElementById("q").focus(); }
  });
  setInterval(check, 10 * 60000);

  apply();
})();
</script>
</body>
</html>`;
}

export function renderRss(items, updated) {
  return `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel>
<title>${esc(SITE.name)}</title><link>${esc(SITE.url)}</link><description>${esc(SITE.tagline)}</description>
<lastBuildDate>${new Date(updated).toUTCString()}</lastBuildDate>
${items.map((i) => `<item><title>${esc(i.title)}</title><link>${esc(i.link)}</link><guid isPermaLink="false">${i.id}</guid><pubDate>${new Date(i.date).toUTCString()}</pubDate><source url="${esc(SITE.url)}">${esc(i.source)}</source>${i.summary ? `<description>${esc(i.summary)}</description>` : ""}${i.categories.map((c) => `<category>${esc(c)}</category>`).join("")}</item>`).join("\n")}
</channel></rss>`;
}

export function renderPrivacy(updated) {
  const contact = SITE.contactEmail
    ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>`
    : "the contact address listed on this site";
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Privacy &amp; Cookies — ${esc(SITE.name)}</title>
${adsLive() ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">` : ""}
<style>
:root{--bg:#f7f4ee;--ink:#1d1a16;--ink2:#5b554c;--accent:#0f6b5c;--rule:#e4ddd0}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){--bg:#14130f;--ink:#efe9de;--ink2:#b5ad9f;--accent:#5cc2a8;--rule:#2f2c25}}
:root[data-theme="dark"]{--bg:#14130f;--ink:#efe9de;--ink2:#b5ad9f;--accent:#5cc2a8;--rule:#2f2c25}
body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.65 Georgia,serif}
main{max-width:720px;margin:0 auto;padding:40px 16px 80px}
h1{font-size:34px;line-height:1.15;margin:0 0 6px}h2{font-size:21px;margin:32px 0 8px}
p,li{color:var(--ink2)}a{color:var(--accent)}.back{font:14px system-ui,sans-serif}
.small{font:13px system-ui,sans-serif;color:var(--ink2);border-bottom:1px solid var(--rule);padding-bottom:16px}
</style></head><body><main>
<p class="back"><a href="./">← ${esc(SITE.name)}</a></p>
<h1>Privacy &amp; Cookies</h1>
<p class="small">Last updated ${new Date(updated).toISOString().slice(0, 10)}</p>
<h2>What this site is</h2>
<p>${esc(SITE.name)} automatically gathers UAE real estate headlines from public news feeds and links to the original publishers. We do not ask you to register and we do not collect your name, email or other personal details through this site.</p>
<h2>Advertising</h2>
<p>We use Google AdSense to show ads. Google and its partners use cookies and similar technologies to serve ads based on your visits to this and other websites. Google's use of advertising cookies lets it and its partners serve ads to you based on your visits to this site and/or other sites on the internet.</p>
<ul>
<li>You can opt out of personalised advertising in <a href="https://adssettings.google.com" rel="noopener">Google Ads Settings</a>.</li>
<li>You can opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info</a>.</li>
<li>Learn how Google uses information from sites that use its services: <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">policies.google.com/technologies/partner-sites</a>.</li>
</ul>
<p>Where the law requires it (for example, for visitors in the EEA, UK or Switzerland), we ask for your consent before personalised ads or cookies are used.</p>
<h2>Hosting and fonts</h2>
<p>The site is served as static pages. Our hosting provider may keep standard server logs, such as IP address and browser type, for security. Fonts load from Google Fonts.</p>
<h2>Links to other sites</h2>
<p>Headlines link to third-party publishers. Their privacy practices are their own.</p>
<h2>Contact</h2>
<p>For questions about this policy or to request content removal, contact ${contact}.</p>
<p class="back" style="margin-top:40px">${footerLinks()}</p>
</main></body></html>`;
}
