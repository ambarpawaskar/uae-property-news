// About, Editorial policy and Contact pages. They describe how the site really works,
// including the automation and AI, because reviewers (and readers) check that.
import { SITE, FEEDS, LAUNCHES } from "../config.mjs";
import { esc } from "./render.mjs";
import { shell } from "./render-launches.mjs";

const url = (path) => SITE.url.replace(/\/?$/, "/") + path;
const email = () =>
  SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "our contact address (being set up)";
const editorLine = () => (SITE.editor ? `${esc(SITE.name)} is edited by ${esc(SITE.editor)}.` : "");

function page(slug, title, description, sections, updated) {
  const body = `
<section class="wrap page-head">
  <div class="crumbs"><a href="./">Home</a> / ${esc(title)}</div>
  <h1>${esc(title)}</h1>
</section>
<main class="wrap"><div class="body" style="padding:12px 0 40px">
${sections.map(([h, paras]) => `${h ? `<h2 class="sec">${esc(h)}</h2>` : ""}${paras.map((p) => (p.startsWith("<ul") ? p : `<p>${p}</p>`)).join("")}`).join("\n")}
</div></main>`;
  return shell({ title: `${title} | ${SITE.name}`, description, canonical: url(slug), base: "", theme: SITE.theme, body, updated, active: "", ogType: "website" });
}

export function renderInfoPages(updated) {
  const publishers = [...new Set(FEEDS.filter((f) => f.type !== "search").map((f) => f.name))].join(", ");
  return {
    "about.html": page("about.html", "About us", `What ${SITE.name} is and how it works.`, [
      ["", [
        `${esc(SITE.name)} follows the UAE property market in one place: Dubai, Abu Dhabi, Sharjah and the Northern Emirates. ${editorLine()}`,
      ]],
      ["What you'll find here", [
        `<b>Latest news.</b> Every hour we gather property headlines from UAE and regional publishers, including ${esc(publishers)}, along with Google News searches. Headlines are filtered for UAE real estate, sorted by emirate and topic, and always link to the original article. The reporting belongs to those publishers.`,
        `<b>New launches.</b> A page for each new residential project or phase announced in the UAE, with a key-facts table (developer, location, prices, payment plan and handover, where reported), a short article and links to every report we used.`,
      ]],
      ["How it's made", [
        `Collecting, filtering and tagging the news is automated. Launch articles are written with AI assistance (Anthropic's Claude) only from the reports linked on each page, and they are labelled as such. See our <a href="editorial-policy.html">editorial policy</a> for the rules they follow.`,
      ]],
      ["Get in touch", [`Questions, corrections or partnership enquiries: ${email()}.`]],
    ], updated),

    "editorial-policy.html": page("editorial-policy.html", "Editorial policy", `How ${SITE.name} sources, writes and corrects its content.`, [
      ["Sources", [
        "News headlines come from established publishers and are always credited and linked. We show a headline and a short summary only, never the full article.",
        `Launch pages draw on news reports and developers' own announcements. Every report used is listed and linked under "Sources" on the page.`,
      ]],
      ["Automation and AI", [
        `Our systems gather and sort headlines automatically every hour. Launch articles are drafted by an AI model (${esc(LAUNCHES.model)}) from the linked reports and published automatically. Each one carries a note saying so.`,
        "The AI is instructed to use only facts stated in the reports, to attribute figures to them, to write in a neutral news style without promotional language, and to reject stories that are not genuine new UAE launches.",
        "Pages without a substantial article are kept out of search engines until one is available.",
      ]],
      ["Accuracy", [
        "Prices, payment plans, unit counts and handover dates are shown as reported and can change before or during sales. Always confirm details with the developer or a RERA-registered agent before making decisions.",
        "Nothing on this site is investment, legal or financial advice.",
      ]],
      ["Independence and advertising", [
        "Ads are shown through Google AdSense and are labelled \"Advertisement\". Advertisers do not choose or edit our coverage. Any sponsored content will always be clearly labelled as such.",
      ]],
      ["Corrections and removals", [
        `If you spot an error, or you are a publisher or developer and want a link or page corrected or removed, email ${email()} with the page address. We review every request and correct or remove content where needed.`,
      ]],
    ], updated),

    "contact.html": page("contact.html", "Contact", `How to reach ${SITE.name}.`, [
      ["", [
        `Email: ${email()}`,
        "Write to us about corrections, removal requests, news tips about new launches, or advertising and partnerships.",
        "For corrections, please include the page address and what needs to change.",
      ]],
    ], updated),

    "privacy.html": page("privacy.html", "Privacy & cookies", `How ${SITE.name} handles advertising, cookies and data.`, [
      ["", [
        `Last updated ${new Date(updated).toISOString().slice(0, 10)}.`,
      ]],
      ["What this site is", [
        `${esc(SITE.name)} automatically gathers UAE real estate headlines from public news feeds and links to the original publishers. We do not ask you to register and we do not collect your name, email or other personal details through this site.`,
      ]],
      ["Advertising", [
        "We use Google AdSense to show ads. Google and its partners use cookies and similar technologies to serve ads based on your visits to this and other websites. Google's use of advertising cookies lets it and its partners serve ads to you based on your visits to this site and/or other sites on the internet.",
        `<ul><li>You can opt out of personalised advertising in <a href="https://adssettings.google.com" rel="noopener">Google Ads Settings</a>.</li><li>You can opt out of some third-party vendors' use of cookies for personalised advertising at <a href="https://www.aboutads.info/choices/" rel="noopener">aboutads.info</a>.</li><li>Learn how Google uses information from sites that use its services: <a href="https://policies.google.com/technologies/partner-sites" rel="noopener">policies.google.com/technologies/partner-sites</a>.</li></ul>`,
        "Where the law requires it (for example, for visitors in the EEA, UK or Switzerland), we ask for your consent before personalised ads or cookies are used.",
      ]],
      ["Hosting and fonts", [
        "The site is served as static pages. Our hosting provider may keep standard server logs, such as IP address and browser type, for security. Fonts load from Google Fonts.",
      ]],
      ["Links to other sites", [
        "Headlines link to third-party publishers. Their privacy practices are their own.",
      ]],
      ["Contact", [
        `For questions about this policy or to request content removal, contact ${SITE.contactEmail ? `<a href="mailto:${esc(SITE.contactEmail)}">${esc(SITE.contactEmail)}</a>` : "the contact address listed on this site"}.`,
      ]],
    ], updated),
  };
}
