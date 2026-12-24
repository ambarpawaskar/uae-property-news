// Site themes. Pick one with SITE.theme in config.mjs.
// Each theme sets fonts, light + dark colours, and optional extra CSS for layout changes.

const v = (o) => Object.entries(o).map(([k, val]) => `--${k}:${val}`).join(";");

export const THEMES = {
  editorial: {
    label: "Editorial",
    about: "Classic newspaper: cream paper, serif headlines, teal accents.",
    fonts: "family=Newsreader:opsz,wght@6..72,500;6..72,600&family=Inter:wght@400;500;600",
    head: "Newsreader,Georgia,serif",
    body: "Inter,system-ui,sans-serif",
    light: { bg: "#f7f4ee", paper: "#fffdf9", ink: "#1d1a16", ink2: "#5b554c", ink3: "#8a8378", rule: "#e4ddd0", accent: "#0f6b5c", "accent-soft": "#e3efe9", gold: "#b3832f", chip: "#efe9dd", pill: "99px" },
    dark: { bg: "#14130f", paper: "#1b1a16", ink: "#efe9de", ink2: "#b5ad9f", ink3: "#857e72", rule: "#2f2c25", accent: "#5cc2a8", "accent-soft": "#1d2e29", gold: "#d7ab5b", chip: "#25231d" },
    css: "",
  },

  skyline: {
    label: "Skyline",
    about: "Luxury Dubai: midnight-navy masthead, gold details, elegant serif.",
    fonts: "family=Playfair+Display:wght@500;600&family=Manrope:wght@400;500;600",
    head: "'Playfair Display',Georgia,serif",
    body: "Manrope,system-ui,sans-serif",
    light: { bg: "#f4f3ef", paper: "#ffffff", ink: "#0e1a2b", ink2: "#4a5568", ink3: "#8a93a3", rule: "#e2e0d8", accent: "#9c7a3c", "accent-soft": "#f3ecdf", gold: "#9c7a3c", chip: "#ebe8df", pill: "2px" },
    dark: { bg: "#0a1220", paper: "#111b2d", ink: "#eef0f4", ink2: "#aeb6c4", ink3: "#77819a", rule: "#1f2b40", accent: "#d4b06a", "accent-soft": "#2a2a22", gold: "#d4b06a", chip: "#1a2538" },
    css: `
header.mast{--ink:#f3eee4;--ink2:#c8c1b3;--ink3:#9d9686;background:#0e1a2b;color:var(--ink);border-bottom:3px solid var(--gold)}
header.mast h1 span{color:var(--gold)}
.live::before{background:var(--gold);box-shadow:0 0 0 3px rgba(212,176,106,.25)}
.day{border-bottom-color:var(--gold)!important;color:var(--gold)!important}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.tag{background:transparent;border:1px solid var(--gold);color:var(--gold)}
h1{letter-spacing:.01em!important}`,
  },

  desert: {
    label: "Desert",
    about: "Warm sand and terracotta, soft rounded cards, friendly serif.",
    fonts: "family=Fraunces:opsz,wght@9..144,500;9..144,600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600",
    head: "Fraunces,Georgia,serif",
    body: "'DM Sans',system-ui,sans-serif",
    light: { bg: "#f3ebe0", paper: "#fbf6ef", ink: "#2b1d14", ink2: "#6b5446", ink3: "#9a8576", rule: "#e3d5c4", accent: "#b5532f", "accent-soft": "#f5e0d4", gold: "#7a8450", chip: "#eadccb", pill: "12px" },
    dark: { bg: "#1a130e", paper: "#231a14", ink: "#f3e8dc", ink2: "#c2ad9b", ink3: "#8f7a6a", rule: "#382a20", accent: "#e88a62", "accent-soft": "#3a2419", gold: "#b5bf86", chip: "#2e231b" },
    css: `
.lead,.side{background:var(--paper);border-radius:16px;padding:18px!important;border:1px solid var(--rule)!important}
.sides{gap:12px}
.lead-img,.thumb{border-radius:12px!important}
.row{background:var(--paper);border:1px solid var(--rule);border-radius:16px;padding:16px;margin-top:12px}
.day{border-bottom:0!important;padding-bottom:0!important}
.ad-feed{border-bottom:0!important}`,
  },

  minimal: {
    label: "Minimal",
    about: "Modern tech style: all sans-serif, crisp white, two-column card grid.",
    fonts: "family=Inter+Tight:wght@500;600;700&family=Inter:wght@400;500;600",
    head: "'Inter Tight',Inter,system-ui,sans-serif",
    body: "Inter,system-ui,sans-serif",
    light: { bg: "#ffffff", paper: "#f8fafc", ink: "#0f172a", ink2: "#475569", ink3: "#94a3b8", rule: "#e2e8f0", accent: "#2563eb", "accent-soft": "#e0e9ff", gold: "#2563eb", chip: "#f1f5f9", pill: "8px" },
    dark: { bg: "#0b0f17", paper: "#121826", ink: "#e5e9f0", ink2: "#a3adbf", ink3: "#6b768a", rule: "#1e2636", accent: "#6d9bff", "accent-soft": "#17233d", gold: "#6d9bff", chip: "#161d2b" },
    css: `
header.mast{text-align:left;border-bottom:1px solid var(--rule)}
header.mast .stats{justify-content:flex-start}
h1{font-weight:700!important;letter-spacing:-.035em!important}
.grp{display:grid;grid-template-columns:1fr 1fr;gap:14px;padding-bottom:8px}
.grp .day,.grp .ad-feed{grid-column:1/-1}
.day{border-bottom:1px solid var(--rule)!important;color:var(--ink3)!important}
.row{display:flex;flex-direction:column;gap:6px;border:1px solid var(--rule);border-radius:12px;padding:16px;background:var(--paper)}
.row .thumb{order:-1;width:100%;height:150px;display:block!important}
.row h3{font-size:18px!important;font-weight:600!important}
.lead h2,.side h3{font-weight:600!important}
.ad-feed{border:0!important}
@media (max-width:600px){.grp{grid-template-columns:1fr}}`,
  },

  bulletin: {
    label: "Bulletin",
    about: "Bold breaking-news look: black and red, condensed uppercase headlines.",
    fonts: "family=Archivo+Narrow:wght@500;600;700&family=Source+Sans+3:wght@400;500;600",
    head: "'Archivo Narrow','Arial Narrow',sans-serif",
    body: "'Source Sans 3',system-ui,sans-serif",
    light: { bg: "#ffffff", paper: "#ffffff", ink: "#111111", ink2: "#444444", ink3: "#777777", rule: "#e5e5e5", accent: "#d71920", "accent-soft": "#fde8e8", gold: "#d71920", chip: "#f2f2f2", pill: "0" },
    dark: { bg: "#0d0d0d", paper: "#161616", ink: "#f2f2f2", ink2: "#bdbdbd", ink3: "#888888", rule: "#2a2a2a", accent: "#ff4747", "accent-soft": "#3a1414", gold: "#ff4747", chip: "#1f1f1f" },
    css: `
header.mast{border-bottom:6px solid var(--accent)}
h1{text-transform:uppercase;font-weight:700!important;letter-spacing:-.01em!important}
.lead h2{text-transform:uppercase;font-weight:700!important}
.side h3,.row h3{font-weight:600!important}
.kicker{background:var(--accent);color:#fff;display:inline-block;padding:2px 8px}
.day{background:var(--ink);color:var(--bg)!important;border:0!important;padding:8px 12px!important;margin-top:20px!important}
.chip[aria-pressed="true"]{background:var(--ink);color:var(--bg)}
.live::before{background:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}`,
  },

};

export function themeHead(name) {
  const t = THEMES[name] || THEMES.editorial;
  const base = `--head:${t.head};--body:${t.body}`;
  return {
    fontsHref: `https://fonts.googleapis.com/css2?${t.fonts}&display=swap`,
    css: `:root{${base};${v(t.light)}}
@media (prefers-color-scheme:dark){:root:not([data-theme="light"]){${v(t.dark)}}}
:root[data-theme="dark"]{${v(t.dark)}}`,
    extra: t.css,
  };
}
