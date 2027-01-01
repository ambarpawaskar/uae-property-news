// ─────────────────────────────────────────────────────────────
//  Site + source configuration. Edit this file to customise.
// ─────────────────────────────────────────────────────────────

export const SITE = {
  name: "UAE Property Wire",
  tagline: "Every UAE real estate headline, updated hourly",
  url: "https://ambarpawaskar.github.io/uae-property-news/", // change to https://uaepropertywire.com/ once the domain is connected
  timezone: "Asia/Dubai",
  keepDays: 30,      // how long stories stay in the archive
  maxItems: 1200,    // hard cap on archive size
  renderItems: 400,  // how many stories are written into the page
  contactEmail: "",  // shown on Contact/About/Privacy. REQUIRED before applying to AdSense
  editor: "",        // your name (or the publication's editor), shown on About and Editorial policy
  theme: "editorial", // editorial | skyline | desert | minimal | bulletin  (see scripts/themes.mjs)
  layout: "magazine", // magazine (hero + launches + photo cards) | classic (headline list, uses theme)
  domain: "",        // e.g. "uaepropertywire.com" → writes CNAME for GitHub Pages. AdSense needs your own domain.
};

// ── Google AdSense ────────────────────────────────────────────
// 1. Paste your publisher ID ("ca-pub-1234567890123456") into `client`.
// 2. In AdSense → Ads → By ad unit, create the units below and paste each slot ID.
// Until `client` is set, the site shows grey placeholder boxes so you can review the layout.
export const ADS = {
  client: "ca-pub-5037233700806018",
  slots: {
    header:  "",  // Display ad, responsive. Below the masthead, top of every page.
    sidebar: "",  // Display ad, responsive (renders 300×250). Top of the right column.
    sticky:  "",  // Display ad, vertical (300×600). Follows the reader down the sidebar. Desktop only.
    inFeed:  "",  // In-feed ad (fluid). Shows up between headlines in the story list.
    inArticle: "", // Display ad, responsive (336×280). Between sections of long guides.
    inFeedLayoutKey: "", // AdSense gives in-feed units a layout key, e.g. "-6t+ed+2i-1n-4w"
  },
  inFeedEvery: 8,  // one in-feed ad after every N headlines…
  inFeedMax: 0,    // …at most this many per page. 0 = none: the headline list is other publishers' content,
                   //    so ads stay beside the site's own content. Raise to ~3 once AdSense has approved the site.
};

const gnews = (q, days = 3) =>
  `https://news.google.com/rss/search?q=${encodeURIComponent(q + ` when:${days}d`)}&hl=en-AE&gl=AE&ceid=AE:en`;

// type "direct": publisher feed, already property-focused → only UAE filter applied
// type "general": broad business feed → must match property AND UAE keywords
// type "search": Google News query → same filters as "general", links resolve via Google
export const FEEDS = [
  { name: "The National", type: "direct",  url: "https://www.thenationalnews.com/arc/outboundfeeds/rss/category/business/property/?outputType=xml" },
  { name: "Arabian Business", type: "general", url: "https://www.arabianbusiness.com/feed" },
  { name: "Khaleej Times", type: "general", url: "https://www.khaleejtimes.com/stories.rss" },
  { name: "Construction Week", type: "general", url: "https://www.constructionweekonline.com/feed" },
  { name: "AGBI", type: "general", url: "https://www.agbi.com/feed/" },

  { name: "Google News", type: "search", url: gnews('"Dubai real estate" OR "Dubai property"') },
  { name: "Google News", type: "search", url: gnews('"Abu Dhabi real estate" OR "Abu Dhabi property"') },
  { name: "Google News", type: "search", url: gnews('"UAE real estate" OR "UAE property market"') },
  { name: "Google News", type: "search", url: gnews('(Sharjah OR "Ras Al Khaimah" OR Ajman) property') },
  { name: "Google News", type: "search", url: gnews('"Dubai Land Department" OR RERA Dubai') },
  { name: "Google News", type: "search", url: gnews('Dubai off-plan launch') },
  { name: "Google News", type: "search", url: gnews('Dubai rent OR rental prices UAE') },
  { name: "Google News", type: "search", url: gnews('UAE mortgage home loan') },
  { name: "Google News", type: "search", url: gnews('Emaar OR Aldar OR Damac OR Nakheel OR Sobha OR Binghatti') },

  // One search per major developer, so each gets its own share of the feed.
  { name: "Google News", type: "search", url: gnews('"Emaar" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Aldar" property', 14) },
  { name: "Google News", type: "search", url: gnews('"DAMAC" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Nakheel" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Sobha" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Binghatti" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Azizi" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Ellington" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Meraas" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Danube" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Omniyat" property', 14) },
  { name: "Google News", type: "search", url: gnews('"Select Group" property', 14) },
  { name: "Sobha Realty", type: "general", url: "https://www.sobha.com/feed/" },
];

export const PROPERTY_RE =
  /\b(real[- ]estate|propert(y|ies)|off-?plan|villas?|apartments?|housing|homes|home (prices|sales|purchases?|buyers?|owners?|loans?|ownership)|(buy|buying|rent|renting|own|owning|sell|selling) a home|holiday[- ]homes?|ready[- ]built homes?|homebuyers?|homeowners?|mortgages?|rent(s|al|als|ed)?|landlords?|tenants?|realty|freehold|leasehold|emaar|aldar|damac|nakheel|sobha|meraas|binghatti|ellington|azizi|danube|omniyat|imkan|modon|arada|select group|dubai holding|land department|DLD|RERA|brokerages?|handover|masterplan|master-planned|residential|townhouses?|penthouses?|(land|residential|commercial|villa|freehold|industrial|mixed-use) plots?|plots? of land|land sale)\b/i;

// Stories matching this are dropped even if they mention property (sponsorships, events, off-topic).
export const EXCLUDE_RE =
  /\b(football|super cup|cricket|tennis|golf tournament|betting|baker(y|ies)|christmas|NYE|new year'?s eve|fireworks|concert|recipe|restaurants?|horoscope|Houthis?|war live|horse racing|racing|racecourse|jockeys?|Godolphin|bus (routes?|stops?|lines?|services?)|check timings|traffic alert|road closures?)\b/i;

export const UAE_RE =
  /\b(UAE|U\.A\.E|Emirates|Emirati|Dubai|Abu Dhabi|Sharjah|Ajman|Ras Al[- ]Khaimah|RAK|Fujairah|Umm Al[- ]Quwain)\b/i;

export const EMIRATES = [
  ["Dubai", /\bDubai\b/i],
  ["Abu Dhabi", /\bAbu Dhabi\b/i],
  ["Sharjah", /\bSharjah\b/i],
  ["Ras Al Khaimah", /\b(Ras Al[- ]Khaimah|RAK)\b/i],
  ["Ajman", /\bAjman\b/i],
  ["Umm Al Quwain", /\bUmm Al[- ]Quwain\b/i],
  ["Fujairah", /\bFujairah\b/i],
];

// First matching category becomes the story's primary label.
export const CATEGORIES = [
  ["Launches", /\b(launch(es|ed)?|unveil(s|ed)?|off-?plan|new project|new development|breaks ground|groundbreaking)\b/i],
  ["Rentals", /\b(rent(s|al|als)?|landlords?|tenants?|lease|Ejari|rental index)\b/i],
  ["Policy", /\b(law|regulat\w*|decree|RERA|land department|DLD|visa|golden visa|ministry|government|policy|rules?|fees?|tax)\b/i],
  ["Finance", /\b(mortgages?|home loans?|interest rates?|banks?|financ\w*|REIT|IPO|bonds?|sukuk|tokeni[sz]\w*|fund)\b/i],
  ["Market", /\b(prices?|sales|transactions?|record|market|demand|supply|data|report|index|surge|decline|growth|Q[1-4]|quarter|billion|million)\b/i],
  ["Developers", /\b(emaar|aldar|damac|nakheel|sobha|meraas|binghatti|ellington|azizi|danube|omniyat|imkan|modon|arada|developers?)\b/i],
  ["Construction", /\b(construction|contracts?|infrastructure|metro|roads?|completion|handover|built|building)\b/i],
  ["Luxury", /\b(luxury|ultra-prime|prime|branded residences?|mansion|penthouse|billionaire)\b/i],
];

// ─────────────────────────────────────────────────────────────
//  New Launches section
// ─────────────────────────────────────────────────────────────
export const LAUNCHES = {
  keepDays: 365,          // project pages stay up for a year (good for search traffic)
  maxArticlesPerRun: 6,   // AI-written articles per hourly run: caps the API cost
  model: "claude-opus-5-5",
  feeds: [
    { name: "Google News", type: "search", url: gnews('(launches OR unveils OR "new project") (Dubai OR "Abu Dhabi" OR Sharjah OR "Ras Al Khaimah") (residences OR villas OR apartments OR tower OR community)') },
    { name: "Google News", type: "search", url: gnews('(Emaar OR Aldar OR Damac OR Nakheel OR Sobha OR Binghatti OR Ellington OR Danube OR Azizi OR Omniyat OR Samana OR Imtiaz OR Arada) launches') },
    { name: "Google News", type: "search", url: gnews('off-plan launch "payment plan" Dubai OR "Abu Dhabi" OR "Ras Al Khaimah"') },
    { name: "Ellington Properties", type: "developer", url: "https://www.ellingtonproperties.ae/feed/" },
    { name: "Danube Properties", type: "developer", url: "https://danubeproperties.com/feed/" },
    { name: "Arada", type: "developer", url: "https://www.arada.com/en/feed" },
  ],
};

// Used to tag launches with their developer. [display name, pattern]
export const DEVELOPERS = [
  ["Emaar", /\bEmaar\b/i], ["Aldar", /\bAl ?Dar\b/i], ["Damac", /\bDamac\b/i], ["Nakheel", /\bNakheel\b/i],
  ["Sobha Realty", /\bSobha\b/i], ["Meraas", /\bMeraas\b/i], ["Binghatti", /\bBinghatti\b/i],
  ["Ellington Properties", /\bEllington\b/i], ["Azizi Developments", /\bAzizi\b/i], ["Danube Properties", /\bDanube\b/i],
  ["Omniyat", /\bOmniyat\b/i], ["Imkan", /\bImkan\b/i], ["Modon", /\bModon\b/i], ["Arada", /\bArada\b/i],
  ["Select Group", /\bSelect Group\b/i], ["Dubai Holding", /\bDubai Holding\b/i], ["Wasl", /\bWasl\b/i],
  ["Deyaar", /\bDeyaar\b/i], ["Majid Al Futtaim", /\bMajid Al Futtaim\b/i], ["Bloom Holding", /\bBloom\b/i],
  ["Reportage", /\bReportage\b/i], ["Samana Developers", /\bSamana\b/i], ["Imtiaz Developments", /\bImtiaz\b/i],
  ["Object 1", /\bObject ?1\b/i], ["Tiger Properties", /\bTiger (Properties|Group)\b/i], ["Expo City Dubai", /\bExpo City\b/i],
  ["Meydan", /\bMeydan\b/i], ["Al Habtoor", /\bHabtoor\b/i], ["Union Properties", /\bUnion Properties\b/i],
  ["Eagle Hills", /\bEagle Hills\b/i], ["RAK Properties", /\bRAK Properties\b/i], ["Marjan", /\bMarjan\b/i],
  ["Al Hamra", /\bAl Hamra\b/i], ["Taraf", /\bTaraf\b/i], ["Nshama", /\bNshama\b/i], ["Tomorrow World", /\bTomorrow World\b/i],
  ["Dubai South", /\bDubai South\b/i], ["LEOS", /\bLEOS\b/], ["Sol Properties", /\bSol Properties\b/i],
  ["Iman Developers", /\bIman Developers\b/i], ["Pantheon", /\bPantheon\b/i], ["Condor", /\bCondor\b/i],
  ["Shapoorji Pallonji", /\bShapoorji\b/i], ["Mag Property", /\bMAG (Property|Lifestyle)\b/i],
];

// Communities used to tag where a launch is (longest match wins).
export const AREAS = [
  "Dubai Marina", "Downtown Dubai", "Business Bay", "Jumeirah Village Circle", "JVC", "Jumeirah Village Triangle", "JVT",
  "Dubai Hills Estate", "Dubai Hills", "Palm Jumeirah", "Palm Jebel Ali", "Dubai Creek Harbour", "Dubai Islands",
  "Dubai South", "Meydan", "Mohammed Bin Rashid City", "MBR City", "Al Furjan", "Arjan", "Jumeirah Lake Towers", "JLT",
  "Dubailand", "Al Jaddaf", "Sobha Hartland", "Emaar Beachfront", "City Walk", "Bluewaters", "Al Barari", "Town Square",
  "Arabian Ranches", "The Valley", "Dubai Maritime City", "Mina Rashid", "Ras Al Khor", "Dubai Investment Park",
  "Damac Lagoons", "Damac Hills", "Nad Al Sheba", "Jumeirah Golf Estates", "Tilal Al Ghaf", "Expo City", "Al Wasl",
  "Dubai Production City", "Motor City", "Sports City", "Dubai Science Park", "Al Satwa", "Jumeirah", "La Mer",
  "Saadiyat Island", "Yas Island", "Al Reem Island", "Reem Island", "Al Raha", "Hudayriyat", "Al Jubail Island",
  "Ramhan Island", "Al Fahid Island", "Masdar City", "Al Shamkha", "Khalifa City", "Al Marjan Island", "Al Hamra Village",
  "Mina Al Arab", "Aljada", "Tilal City", "Sharjah Waterfront", "Maryam Island", "Al Zorah", "Ajman Corniche",
];
