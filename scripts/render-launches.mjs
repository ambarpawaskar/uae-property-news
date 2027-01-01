// Pages for the New Launches section: /launches/ and /launches/<project>.html
import { SITE, ADS, EMIRATES } from "../config.mjs";
import { themeHead } from "./themes.mjs";
import { BASE_CSS, LAUNCH_CSS, THEME_BOOT, ad, adsLive, esc, safeUrl, fmt, sectionNav, footerLinks , analyticsHead, analyticsBody } from "./render.mjs";
import { magShell } from "./mag-shell.mjs";



// Lazy ad loader for these pages (same rules as the homepage: only fill slots that are on screen).
const AD_JS = `<script>(()=>{const p=new Set(document.querySelectorAll("ins.ad-ins"));const f=i=>{if(!p.has(i)||!i.offsetWidth)return;p.delete(i);i.classList.add("adsbygoogle");try{(window.adsbygoogle=window.adsbygoogle||[]).push({})}catch(e){}};if("IntersectionObserver"in window){const io=new IntersectionObserver(es=>es.forEach(e=>e.isIntersecting&&f(e.target)),{rootMargin:"400px 0px"});p.forEach(i=>io.observe(i))}else p.forEach(f)})();</script>`;

const day = (iso) => fmt(iso, { day: "numeric", month: "long", year: "numeric" });
const where = (p) => [p.area, p.emirate].filter((v, i, a) => v && a.indexOf(v) === i).join(", ");
const url = (path) => SITE.url.replace(/\/?$/, "/") + path;

// A page counts as substantial (worth indexing) once it has a real article, not just the automatic summary.
export const isIndexable = (p) => (p.article?.paragraphs || []).join(" ").split(/\s+/).length >= 150;

export function shell({ title, description, canonical, base, theme, body, jsonLd = "", updated, active = "launches", noindex = false, ogType = "article" }) {
  if (SITE.layout === "magazine") return magShell({ title, description, canonical, base, body, jsonLd, updated, active, noindex, ogType });
  const th = themeHead(theme);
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${esc(th.fontsHref)}" rel="stylesheet">
${adsLive() ? `<meta name="google-adsense-account" content="${esc(ADS.client)}">
<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${esc(ADS.client)}" crossorigin="anonymous"></script>` : ""}
${jsonLd}
${THEME_BOOT}
<style>
${th.css}
${BASE_CSS}
${LAUNCH_CSS}
${th.extra}
</style>
</head>
<body>
${analyticsBody()}
<header class="mast mast-sm"><div class="wrap">
  <a class="brand" href="${base}./">${esc(SITE.name).replace(/(\S+)$/, "<span>$1</span>")}</a>
  ${sectionNav(active, base)}
</div></header>
<div class="wrap">${ad("header", "ad-header", "Header · responsive leaderboard")}</div>
${body}
<footer><div class="wrap">© ${new Date(updated).getUTCFullYear()} ${esc(SITE.name)} · ${footerLinks(base)}</div></footer>
${adsLive() ? AD_JS : ""}
</body>
</html>`;
}

const miniFacts = (p) =>
  [p.facts.startingPrice && `From ${p.facts.startingPrice}`, p.facts.paymentPlan && `${p.facts.paymentPlan} plan`, p.facts.handover && `Handover ${p.facts.handover}`, p.facts.units]
    .filter(Boolean)
    .map((f) => `<span>${esc(f)}</span>`)
    .join("");

function autoSummary(p) {
  const outlets = [...new Set(p.sources.map((s) => s.source))];
  const by = outlets.length > 2 ? `${outlets.slice(0, 2).join(", ")} and others` : outlets.join(" and ");
  return `${p.project}${p.developer ? ` by ${p.developer}` : ""}${where(p) ? ` in ${where(p)}` : ""}, as reported by ${by}.`;
}

const card = (p) => `
  <article class="lcard" data-em="${esc(p.emirate || "")}" data-q="${esc(`${p.project} ${p.developer || ""} ${p.area || ""}`.toLowerCase())}">
    <div class="kicker">${esc(p.developer || "New launch")}</div>
    <h2><a href="${esc(p.slug)}.html">${esc(p.project)}</a></h2>
    ${where(p) ? `<div class="where">${esc(where(p))}</div>` : ""}
    <p>${esc(p.article?.summary || autoSummary(p))}</p>
    ${miniFacts(p) ? `<div class="facts-mini">${miniFacts(p)}</div>` : ""}
    <div class="when">First reported ${day(p.firstSeen)} · ${p.sources.length} report${p.sources.length > 1 ? "s" : ""}</div>
  </article>`;

export function renderLaunchIndex(projects, updated, theme = SITE.theme) {
  const ems = EMIRATES.map(([e]) => e).filter((e) => projects.some((p) => p.emirate === e));
  const chip = (val, label, on) => `<button class="chip" data-val="${esc(val)}" aria-pressed="${on}">${esc(label)}</button>`;
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="../">Home</a> / New launches</div>
  <h1>New property launches in the UAE</h1>
  <p class="dek">New residential projects and phases announced by UAE developers, gathered from news reports and developer announcements and updated every hour.</p>
</section>
${projects.length ? `<nav class="bar" aria-label="Filters"><div class="wrap">
  <div class="chips">${chip("", "All emirates", true)}${ems.map((e) => chip(e, e, false)).join("")}</div>
  <input class="search" id="q" type="search" placeholder="Search projects or developers…" aria-label="Search launches">
</div></nav>` : ""}
<main class="wrap">
  ${projects.length ? `<div class="lgrid" id="grid">${projects.map(card).join("")}</div><p class="empty" id="empty">No launches match these filters.</p>` : `<div class="empty-state">No launches detected yet. This page fills in automatically as developers announce new projects.</div>`}
</main>
<script>
(() => {
  const cards = [...document.querySelectorAll(".lcard")], st = { em: "", q: "" };
  const apply = () => { let n = 0; for (const c of cards) { const ok = (!st.em || c.dataset.em === st.em) && (!st.q || c.dataset.q.includes(st.q)); c.classList.toggle("hide", !ok); n += ok; } const e = document.getElementById("empty"); if (e) e.style.display = n ? "none" : "block"; };
  document.querySelectorAll(".chip").forEach((c) => c.addEventListener("click", () => { st.em = c.dataset.val; document.querySelectorAll(".chip").forEach((o) => o.setAttribute("aria-pressed", String(o === c))); apply(); }));
  const q = document.getElementById("q"); if (q) q.addEventListener("input", () => { st.q = q.value.trim().toLowerCase(); apply(); });
})();
</script>`;
  return shell({
    title: `New Property Launches in Dubai & the UAE | ${SITE.name}`,
    description: "The latest off-plan and new residential project launches in Dubai, Abu Dhabi and across the UAE, with developer, location, prices and payment plans as reported.",
    canonical: url("launches/"),
    base: "../",
    theme,
    body,
    updated,
    ogType: "website",
  });
}

export function renderProject(p, related, updated, theme = SITE.theme) {
  const rows = [
    ["Developer", p.developer], ["Location", where(p)], ["Property types", p.facts.propertyTypes], ["Units", p.facts.units],
    ["Starting price", p.facts.startingPrice], ["Payment plan", p.facts.paymentPlan], ["Handover", p.facts.handover],
    ["First reported", day(p.firstSeen)],
  ].filter(([, v]) => v);
  const a = p.article;
  const headline = a?.headline || `${p.project}${p.developer ? `: ${p.developer}` : ""} launch${where(p) ? ` in ${where(p)}` : ""}`;
  const description = a?.summary || autoSummary(p);
  const reported = [p.facts.propertyTypes, p.facts.units, p.facts.startingPrice && `prices from ${p.facts.startingPrice}`, p.facts.paymentPlan && `a ${p.facts.paymentPlan} payment plan`, p.facts.handover && `handover in ${p.facts.handover}`].filter(Boolean);
  const paragraphs = a?.paragraphs?.length ? a.paragraphs : [
    reported.length ? `Details reported so far include ${reported.join(", ")}.` : "Further details such as prices, unit types and handover dates have not been reported yet.",
    `The original coverage is linked below. This page updates automatically as new reports about ${p.project} appear.`,
  ];
  const canonical = url(`launches/${p.slug}.html`);
  const jsonLd = `<script type="application/ld+json">${JSON.stringify({
    "@context": "https://schema.org",
    "@type": "NewsArticle",
    headline,
    description,
    datePublished: p.firstSeen,
    dateModified: a?.generatedAt || p.updated,
    mainEntityOfPage: canonical,
    author: { "@type": "Organization", name: SITE.name },
    publisher: { "@type": "Organization", name: SITE.name },
  }).replace(/</g, "\\u003c")}</script>`;

  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="../">Home</a> / <a href="./">New launches</a> / ${esc(p.project)}</div>
  <h1>${esc(headline)}</h1>
  <p class="dek">${esc(description)}</p>
  <div class="meta">${a ? `Updated ${day(a.generatedAt)}` : `First reported ${day(p.firstSeen)}`} · ${p.sources.length} report${p.sources.length > 1 ? "s" : ""}</div>
</section>
<main class="wrap grid">
  <article>
    <table class="facts"><tbody>${rows.map(([k, v]) => `<tr><th>${esc(k)}</th><td>${esc(v)}</td></tr>`).join("")}</tbody></table>
    <div class="body">${paragraphs.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
    <p class="disclose">${a ? "This article was written with AI assistance from the reports listed below. " : ""}Prices, payment plans and dates are as reported and can change before or during sales. Confirm details with the developer or a RERA-registered agent.</p>
    <h2 class="sec">Sources</h2>
    <ul class="srcs">${[...p.sources].reverse().map((s) => `<li><a href="${esc(safeUrl(s.link))}" target="_blank" rel="noopener nofollow">${esc(s.title)}</a><span>${esc(s.source)} · ${day(s.date)}</span>${s.summary ? `<p class="src-ex">${esc(s.summary)}</p>` : ""}<a class="src-more" href="${esc(safeUrl(s.link))}" target="_blank" rel="noopener nofollow">Read full story at ${esc(s.source)} →</a></li>`).join("")}</ul>
  </article>
  <aside>
    ${ad("sidebar", "ad-side", "Sidebar · 300×250")}
    ${related.length ? `<h4>More launches</h4><ol class="ll">${related.map((r) => `<li><a href="${esc(r.slug)}.html">${esc(r.project)}</a><span>${esc([r.developer, where(r)].filter(Boolean).join(" · "))}</span></li>`).join("")}</ol><p><a class="all" href="./">All new launches →</a></p>` : ""}
    ${ad("sticky", "ad-sticky", "Sticky sidebar · 300×600")}
  </aside>
</main>`;
  return shell({ noindex: !isIndexable(p), title: `${p.project}${p.developer ? ` by ${p.developer}` : ""}: Launch, Prices & Details | ${SITE.name}`, description, canonical, base: "../", theme, body, jsonLd, updated });
}

// More launches: same developer first, then same emirate, then newest.
export function relatedTo(p, all) {
  const others = all.filter((o) => o.slug !== p.slug);
  const score = (o) => (o.developer && o.developer === p.developer ? 2 : 0) + (o.emirate && o.emirate === p.emirate ? 1 : 0);
  return others.sort((a, b) => score(b) - score(a) || b.firstSeen.localeCompare(a.firstSeen)).slice(0, 6);
}
