# Alex Shanjay — Video Editor Portfolio

Portfolio and booking site of **Alex Shanjay**, a remote video editor in Sri Lanka who edits talking-head videos, Reels, YouTube videos and ads for creators and brands worldwide. Live at https://www.alexshanjay.live.

The site has an editorial look: paper texture, stencil display type, an orange accent, work cards in grey trays, and an editing-timeline bar at the bottom.

**Stack:** React 19 · Vite · Tailwind CSS v4 · GSAP (ScrollTrigger) · Lenis · Framer Motion. Fonts are self-hosted via Fontsource (Archivo, Manrope, JetBrains Mono, Instrument Serif, Mrs Saint Delafield).

## Run it

```bash
npm install
npm run dev       # http://localhost:5173
npm run lint      # oxlint
npm run build     # production build → dist/ (pre-rendered, see below)
npm run preview   # serve the build locally
npm run images    # rebuild the portrait WebPs from /assets
```

## Where things live

| What | Where |
|---|---|
| All text, links, video IDs, FAQ, landing pages | `src/data/content.js` |
| Case studies and blog posts | `src/data/articles.js` |
| **All prices**, plans, discount, speed surcharges, rounding | `src/data/pricing.ts` |
| Quote messages (WhatsApp / email), email form sending | `src/lib/quote.js` |
| Head tags + JSON-LD for every page | `src/lib/seo.js` |
| Analytics events | `src/lib/track.js` |

### Prices and plans

Change a price in `src/data/pricing.ts` and it updates everywhere: Plans cards, the plan builder, the price list, the landing pages, the Services rate card and the JSON-LD offers. The builder calculates: subtotal → 10% off (monthly, 4+ videos) → speed (+0 / +25% / +40%) → round to the nearest $5. Plan cards show the fixed plan prices in `PLANS`.

The builder's selection is saved in the URL (e.g. `/?s=8&l=premium&yt=1&builder=1#plans`, or `/?builder=1&plan=growth#plans`), so a link opens the same estimate.

### Email form

Set `remote.form` in `content.js` to switch on the email form: `{ service: "web3forms", key: "<access key>" }` (or `service: "formspree"` with the form ID). Without a key, the "Send by email form" button keeps everything typed and offers WhatsApp, the visitor's email app, or copying the message. "Sent" is shown only after the service confirms.

### Other trust details

In `remote` in `content.js`: `payments` (list of methods shown in "Working from another country"; hidden while empty) and `replyHours` (e.g. `{ from: "09:00", to: "18:00", days: "Monday to Friday" }` in Sri Lanka time; shown in the visitor's time zone). `reviews` shows the Reviews section once it has real entries.

### Add a video

1. Add an entry to `videos` (16:9) or `shorts` (9:16): `{ id: "<YouTube ID or link>", title: "…", category: "…", year: 2026, uploaded: "<ISO date>", seconds: 131 }`. Take `uploaded` and `seconds` from YouTube; they go into the VideoObject schema.
2. Add it to `work` with its filters and a one-line `did` ("what I did"). The order of `work` is the order on the page; the first `WORK_FIRST` (8) show before "Show more".

Players load only after a click, from youtube-nocookie.com.

### Hero clip

`hero.clip` takes a short muted MP4 (e.g. `/video/hero.mp4`). While it's `null`, the hero shows the still frame in `hero.poster`.

## SEO & AI search

- **Pages.** `seoPages` in `content.js` becomes pre-rendered landing pages, each with its own title, description, `<h1>`, examples, prices, suggested plan, FAQ and JSON-LD (`WebPage`, `BreadcrumbList`, `Service`, `FAQPage`, `VideoObject`). Pages with `prices` show USD from `pricing.ts`; pages with `local: true` are for Sri Lankan clients (LKR, schema area Sri Lanka). `footerOnly: true` keeps a page out of the main links.
- **Case studies and blog.** Add an entry to `caseStudies` or `posts` in `src/data/articles.js`; it gets its own page, Article/BlogPosting schema, breadcrumbs and a place in `/case-studies/` or `/blog/`. Only real facts and results.
- **Sitemap.** `dist/sitemap.xml` is generated at build time from the same page list. Bump `site.lastmod` after content changes.
- **llms.txt** in `public/` is hand-written. Update it when prices or pages change.
- **Pre-rendered HTML.** `npm run build` renders every page to static HTML (`src/entry-server.jsx` → `scripts/prerender.js`), then the browser hydrates it. Components must render the same thing on the server and on first load: read `window`, `sessionStorage` or the time inside effects.
- **Schema rules:** FAQ schema uses the same arrays as the visible FAQ. The home page lists VideoObjects only for videos visible without "Show more".

## Analytics

`track()` in `src/lib/track.js` sends `video_play`, `plan_chosen`, `builder_opened`, `quote_sent` and `whatsapp_click` to `window.dataLayer` (GA4 / Tag Manager), `gtag` and Vercel Analytics if any of them is installed. Nothing is connected yet.

## Deploy

Vercel (`vercel.json` sets `trailingSlash: true`). Push a branch to get a preview URL; merge to `main` to go live. `site.url` in `content.js` must match the domain.

## Accessibility & motion

- `prefers-reduced-motion` turns off Lenis, pinning, parallax and the intro slate.
- The intro slate plays once per visit and lasts under 1 second.
- The plan builder works fully by keyboard: native radios and inputs, labelled +/− buttons, errors linked to their fields, focus moved to the first problem.
- The lightbox traps focus; Esc closes it and ←/→ step through items.
