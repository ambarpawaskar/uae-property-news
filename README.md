# UAE Property Wire

An automated UAE real estate news site. Every hour a GitHub Action pulls headlines from UAE and regional publishers, keeps only UAE property stories, tags them by emirate and topic, removes duplicates and publishes a static site to GitHub Pages. You need no server, no database and no npm dependencies.

## How it works

```
config.mjs            feeds, keyword filters, emirate/topic tags, site name
scripts/build.mjs     fetch → parse → filter → tag → dedupe → merge archive
scripts/render.mjs    HTML page + RSS feed
data/news.json        rolling 30-day archive (committed by the bot each run)
public/               generated site: index.html, feed.xml, news.json
.github/workflows/    hourly schedule + GitHub Pages deploy
```

**Sources:** The National (property), Arabian Business, Khaleej Times, Construction Week, AGBI, and Google News searches. The Google News searches also bring in Gulf News, Gulf Business, MEED, Zawya and others. Headlines link to the original articles. The site shows only the title, a short summary and a link, never full article text.

## Run locally

```bash
npm run build        # writes public/index.html
npm run preview      # build + serve at http://localhost:3000
```

## Deploy (one-time, ~5 minutes)

1. Create a new GitHub repository and push this folder to its `main` branch.
2. In the repo, go to **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Go to **Actions → Update news & deploy → Run workflow** to start the first run.
4. Your site is live at `https://<user>.github.io/<repo>/`. Put that address in `SITE.url` in `config.mjs`.

After setup, it updates itself every hour.

## New Launches

The site has a **New launches** section at `/launches/` with one page per project, for example `/launches/palm-springs.html`. Each hourly run does the following:

1. Pulls launch reports from 3 Google News launch searches, 3 developer feeds (Ellington, Danube, Arada) and launch stories already in the news stream.
2. Spots stories about a project being launched, unveiled or released for sale in the UAE. It skips roundups, events, company results and anything outside the UAE.
3. Groups reports of the same project, and tags each project with its developer, community and emirate. It also picks up any price, payment plan, handover date or unit count stated in the headlines.
4. Writes the pages, which include a key-facts table, the article, the source links, related launches, ad slots and structured data for Google (`NewsArticle`). It also updates `sitemap.xml`.

**AI articles (optional).** With an Anthropic API key, each project also gets an original article of about 180–320 words, written by Claude (`claude-opus-5-5`) from the reports alone. Claude also checks that the project really is a new UAE launch, names projects the rules couldn't name, and fills in the key facts. Without a key, only projects with a clear name in the headline are published, with an automatic summary.

To turn it on:
1. Create an API key at console.anthropic.com.
2. In GitHub, go to **Settings → Secrets and variables → Actions → New repository secret**. Name it `ANTHROPIC_API_KEY` and paste the key.

At most `LAUNCHES.maxArticlesPerRun` articles (default 6) are written per run. A project's article is rewritten at most once a day, and only when new reports arrive.

**Ground rules built into the articles:** only facts from the sources, no investment advice, no calls to action, figures attributed to the reports, and a visible note that AI assisted. Developer photos are not copied. There are no enquiry forms, because in Dubai real estate *advertising* needs a DLD/Trakheesi permit, and the section is kept as news.

## AdSense readiness

- **Publisher pages:** About, Editorial policy, Contact and Privacy are generated on every build and linked in every footer. Fill in `SITE.contactEmail` and `SITE.editor` in `config.mjs`. The build prints a warning until the email is set.
- **Thin pages hidden:** launch pages without an article of at least 150 words carry `noindex` and are left out of `sitemap.xml`. They become indexable automatically once an AI article is written.
- **Ads beside original content only:** `ADS.inFeedMax` is `0`, so no ads sit between other publishers' headlines. You can raise it to about 3 after approval.
- **Homepage:** the site's own launch coverage appears above the headline feed.

## Google AdSense

The page has 8 ad slots from 4 ad units. Until you add your publisher ID, they show as striped placeholders.

| Unit | Where | Format | Per page |
|---|---|---|---|
| `header` | Below the masthead | Responsive display | 1 |
| `sidebar` | Top of right column | Display, 300×250 | 1 |
| `sticky` | Follows the reader down the sidebar (desktop only) | Vertical, 300×600 | 1 |
| `inFeed` | After every 8th headline | In-feed (native) | up to 5 |

Ads load only as they scroll into view. That improves viewability and avoids paying for ads nobody sees. In-feed ads hide along with their headline when a reader filters the list.

**Setup**
1. Point a domain you own at the site: set `SITE.domain` in `config.mjs` and add it under Settings → Pages → Custom domain. AdSense won't approve a `github.io` address.
2. Fill in `SITE.contactEmail` and `SITE.url`, then apply at adsense.google.com with your domain.
3. Once approved, create 3 **Display** units (header, sidebar, sticky) and 1 **In-feed** unit in AdSense → Ads → By ad unit.
4. Paste the publisher ID and slot IDs into `ADS` in `config.mjs` and push. The build then adds the AdSense script and writes `ads.txt` automatically.
5. In AdSense → Privacy & messaging, turn on the consent message for EEA/UK visitors.
6. Optional: in Auto ads, enable only **Anchor** (mobile) and leave in-page Auto ads off so they don't clash with these manual slots.

## Themes

Set `SITE.theme` in `config.mjs` to one of the following:

| Theme | Look |
|---|---|
| `editorial` | Classic newspaper: cream paper, serif headlines, teal accents |
| `skyline` | Luxury Dubai: midnight-navy masthead, gold details |
| `desert` | Warm sand and terracotta, rounded cards |
| `minimal` | All sans-serif, crisp white, two-column card grid |
| `bulletin` | Breaking-news style: black and red, condensed uppercase |

Every theme has light and dark versions, which follow the visitor's device setting. `npm run preview` builds one page per theme and serves them at `http://localhost:4173/previews/<theme>.html` so you can compare. To create a new theme, copy one in `scripts/themes.mjs` and change its colours and fonts.

## Customise

- **Add a source:** add an entry to `FEEDS` in `config.mjs`. Use `type: "direct"` for a property-only feed, `"general"` for a broad feed that needs keyword filtering, and a `gnews('...')` query for anything without RSS.
- **Too much noise:** add words to `EXCLUDE_RE`.
- **Missing stories:** widen `PROPERTY_RE` or add another Google News query.
- **Update more often:** change the `cron` line in the workflow.
- **Custom domain:** Settings → Pages → Custom domain.

## Notes

- GitHub pauses scheduled workflows in repos with no activity for 60 days. Bot commits normally keep the repo active, but if updates stop, open the Actions tab and re-enable the workflow.
- Google News links redirect to the publisher. When the same story also arrives from a publisher's own feed, the site keeps the direct link.
