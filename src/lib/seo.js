// Head tags + JSON-LD for every pre-rendered page (home and the SEO landing
// pages). Used by vite.config.js (dev) and scripts/prerender.js (build).
import { faq, hero, profile, seoPages, shorts, site, socials, videos, work, WORK_FIRST } from "../data/content.js";
import { parseId, thumb, watchUrl } from "./youtube.js";
import { CURRENCY, PLANS, PRICE_LIST, PRICES, TEAM_PLANS } from "../data/pricing.ts";
import { articleIndexes, articles, articlesOf } from "../data/articles.js";

const absolute = (path) => new URL(path, site.url).href;
const id = (hash) => absolute(`/#${hash}`);
export const pagePath = (page) => (page ? `/${page.slug}/` : "/");
const allPages = [...seoPages, ...articleIndexes, ...articles];
export const findPage = (pathname) => allPages.find((p) => pathname.replace(/\/+$/, "") === `/${p.slug}`) ?? null;

const personAddress = { "@type": "PostalAddress", addressLocality: profile.location.split(",")[0], addressCountry: "LK" };
// Editing is remote, so the service is offered worldwide. The Sri Lanka pages
// (local rates, shoots) narrow it with `page.local`.
const worldwide = { "@type": "Place", name: "Worldwide" };
const sriLanka = { "@type": "Country", name: "Sri Lanka" };
const areaFor = (page) => (page?.local ? [sriLanka] : [worldwide]);

const allVideos = [
  ...videos.map((v) => ({ ...v, vertical: false })),
  ...shorts.map((v) => ({ ...v, vertical: true })),
];

const isoDuration = (s) => `PT${Math.floor(s / 60) ? `${Math.floor(s / 60)}M` : ""}${s % 60}S`;

const didFor = (vid) => work.find((w) => w.id === vid)?.did;
// Home: only videos a visitor sees without pressing "Show more" (hero, latest
// edits, first Work cards), so the schema matches the visible page.
const homeVideoIds = [...new Set([hero.videoId, ...videos.filter((v) => v.id !== hero.videoId).slice(0, 3).map((v) => v.id), ...work.slice(0, WORK_FIRST).map((w) => w.id)])];

function videoObject(v) {
  const did = didFor(v.id);
  return {
    "@type": "VideoObject",
    name: v.title,
    description: `${v.title}${did ? `: ${did.toLowerCase()}` : ""}. Edited by ${profile.name}, remote video editor.`,
    thumbnailUrl: thumb(v.id, v.vertical),
    ...(v.uploaded && { uploadDate: v.uploaded }),
    ...(v.seconds && { duration: isoDuration(v.seconds) }),
    embedUrl: `https://www.youtube.com/embed/${parseId(v.id)}`,
    url: watchUrl(v.id, v.vertical),
    creator: { "@id": id("person") },
  };
}

// USD offers from pricing.ts — the same numbers shown on the page.
function usdOffers(keys = PRICE_LIST.map((r) => r.key), planId = null) {
  const items = keys.map((key) => PRICE_LIST.find((r) => r.key === key)).filter(Boolean);
  const plans = planId === "all" ? [...PLANS.filter((p) => p.price), ...TEAM_PLANS] : PLANS.filter((p) => p.id === planId);
  return [
    ...plans.map((p) => ({
      "@type": "Offer",
      name: `${p.name} monthly ${TEAM_PLANS.includes(p) ? "package" : "plan"}`,
      description: p.items.join(", "),
      price: String(p.price),
      priceCurrency: CURRENCY,
      priceSpecification: { "@type": "UnitPriceSpecification", price: String(p.price), priceCurrency: CURRENCY, unitText: "MONTH" },
    })),
    ...items.map((r) => ({ "@type": "Offer", name: r.name, description: r.detail, price: String(PRICES[r.key]), priceCurrency: CURRENCY })),
  ];
}

function faqPage(items, url) {
  return {
    "@type": "FAQPage",
    "@id": `${url}#faq`,
    mainEntity: items.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
  };
}

// One connected graph per page: Person ↔ service ↔ website ↔ page ↔ FAQ ↔ videos.
export function structuredData(page) {
  const url = absolute(pagePath(page));
  const person = {
    "@type": "Person",
    "@id": id("person"),
    name: profile.name,
    alternateName: profile.fullName,
    jobTitle: ["Video Editor", "Graphic Designer"],
    description: site.description,
    url: absolute("/"),
    image: absolute(profile.photo),
    homeLocation: { "@type": "Place", name: profile.locationLong },
    email: `mailto:${profile.email}`,
    telephone: profile.phone.replaceAll(" ", ""),
    address: personAddress,
    worksFor: { "@type": "Organization", name: profile.now.org },
    knowsAbout: site.knowsAbout,
    sameAs: socials.map((s) => s.href).filter(Boolean),
  };
  // Video editing as a service offered by the person (no company behind it).
  const editing = {
    "@type": "Service",
    "@id": id("service"),
    name: "Video editing",
    serviceType: "Video editing",
    description: site.description,
    url: absolute("/"),
    provider: { "@id": id("person") },
    areaServed: [worldwide],
    availableChannel: { "@type": "ServiceChannel", serviceUrl: absolute("/"), availableLanguage: "en" },
    offers: usdOffers(undefined, "all"),
  };
  const website = { "@type": "WebSite", "@id": id("website"), url: absolute("/"), name: `${profile.name} — Video Editor`, publisher: { "@id": id("person") }, inLanguage: "en" };
  const webPage = {
    "@type": page ? "WebPage" : "ProfilePage",
    "@id": `${url}#webpage`,
    url,
    name: page ? page.title : site.title,
    description: page ? page.description : site.description,
    isPartOf: { "@id": id("website") },
    about: { "@id": id("person") },
    ...(!page && { mainEntity: { "@id": id("person") } }),
    inLanguage: "en",
    dateModified: site.lastmod,
    ...(page && { breadcrumb: { "@id": `${url}#breadcrumb` } }),
  };

  if (!page) {
    const shown = homeVideoIds.map((vid) => allVideos.find((v) => v.id === vid)).filter(Boolean);
    return { "@context": "https://schema.org", "@graph": [person, editing, website, webPage, faqPage(faq, absolute("/")), ...shown.map(videoObject)] };
  }

  // Case studies, blog posts and their list pages.
  if (page.kind) {
    const parent = articleIndexes.find((i) => i.of === page.kind);
    const trail = [["Home", absolute("/")], ...(page.kind === "index" ? [] : [[parent.nav, absolute(pagePath(parent))]]), [page.nav, url]];
    const crumbs = {
      "@type": "BreadcrumbList",
      "@id": `${url}#breadcrumb`,
      itemListElement: trail.map(([name, item], i) => ({ "@type": "ListItem", position: i + 1, name, item })),
    };
    if (page.kind === "index") {
      const list = articlesOf(page.of);
      return {
        "@context": "https://schema.org",
        "@graph": [
          person,
          website,
          { ...webPage, "@type": "CollectionPage", mainEntity: { "@type": "ItemList", itemListElement: list.map((a, i) => ({ "@type": "ListItem", position: i + 1, url: absolute(pagePath(a)), name: a.headline })) } },
          crumbs,
        ],
      };
    }
    const article = {
      "@type": page.kind === "post" ? "BlogPosting" : "Article",
      "@id": `${url}#article`,
      headline: page.headline,
      description: page.description,
      url,
      mainEntityOfPage: { "@id": `${url}#webpage` },
      datePublished: page.date,
      dateModified: page.updated ?? page.date,
      author: { "@id": id("person") },
      publisher: { "@id": id("person") },
      image: absolute(site.ogImage),
      inLanguage: "en",
    };
    const shown = (page.work ?? []).map((vid) => allVideos.find((v) => v.id === vid)).filter(Boolean);
    return { "@context": "https://schema.org", "@graph": [person, website, webPage, crumbs, article, ...shown.map(videoObject)] };
  }

  const breadcrumb = {
    "@type": "BreadcrumbList",
    "@id": `${url}#breadcrumb`,
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: absolute("/") },
      { "@type": "ListItem", position: 2, name: page.nav, item: url },
    ],
  };
  const service = {
    "@type": "Service",
    "@id": `${url}#service`,
    name: page.nav,
    serviceType: page.serviceType,
    description: page.description,
    url,
    provider: { "@id": id("person") },
    areaServed: areaFor(page),
    ...(page.prices && { offers: usdOffers(page.prices, page.plan) }),
    // LKR rows are "from Rs. …" text, not exact prices, so they stay out of the schema.
  };
  const work = page.work.map((vid) => allVideos.find((v) => v.id === vid)).filter(Boolean);
  return { "@context": "https://schema.org", "@graph": [person, website, webPage, breadcrumb, service, faqPage(page.faq, url), ...work.map(videoObject)] };
}

// Tags in Vite's HtmlTagDescriptor shape ({ tag, attrs, children }).
export function headTags(page) {
  const title = page ? page.title : site.title;
  const description = page ? page.description : site.description;
  const url = absolute(pagePath(page));
  const meta = (attrs) => ({ tag: "meta", attrs });
  return [
    { tag: "title", children: title },
    meta({ name: "description", content: description }),
    meta({ name: "author", content: profile.name }),
    meta({ name: "robots", content: "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" }),
    { tag: "link", attrs: { rel: "canonical", href: url } },
    // Home only: the hero poster is the largest thing on the first screen.
    ...(!page ? [{ tag: "link", attrs: { rel: "preload", as: "image", type: "image/webp", href: hero.poster640, imagesrcset: `${hero.poster640} 640w, ${hero.poster} 1280w`, imagesizes: "(min-width: 1024px) 46vw, 92vw", fetchpriority: "high" } }] : []),
    meta({ property: "og:locale", content: site.locale }),
    meta({ property: "og:site_name", content: `${profile.name} — Video Editor` }),
    meta({ property: "og:type", content: page?.kind === "case" || page?.kind === "post" ? "article" : page ? "website" : "profile" }),
    meta({ property: "og:url", content: url }),
    meta({ property: "og:title", content: title }),
    meta({ property: "og:description", content: description }),
    meta({ property: "og:image", content: absolute(site.ogImage) }),
    meta({ property: "og:image:width", content: "1200" }),
    meta({ property: "og:image:height", content: "630" }),
    meta({ property: "og:image:alt", content: `${profile.name} — video editor for creators and brands worldwide` }),
    meta({ name: "twitter:card", content: "summary_large_image" }),
    meta({ name: "twitter:title", content: title }),
    meta({ name: "twitter:description", content: description }),
    meta({ name: "twitter:image", content: absolute(site.ogImage) }),
    // Geo tags only on the Sri Lanka pages; the rest serve clients anywhere.
    ...(page?.local ? [meta({ name: "geo.region", content: site.geo.region }), meta({ name: "geo.placename", content: site.geo.placename })] : []),
    { tag: "link", attrs: { rel: "alternate", type: "text/plain", title: "LLM summary", href: absolute("/llms.txt") } },
    { tag: "script", attrs: { type: "application/ld+json" }, children: JSON.stringify(structuredData(page)).replaceAll("<", "\\u003c") },
  ];
}

const escapeAttr = (v) => String(v).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
const escapeText = (v) => String(v).replaceAll("&", "&amp;").replaceAll("<", "&lt;");

export function tagsToHtml(tags) {
  return tags
    .map(({ tag, attrs = {}, children }) => {
      const a = Object.entries(attrs)
        .map(([k, v]) => (v === "" ? ` ${k}` : ` ${k}="${escapeAttr(v)}"`))
        .join("");
      if (tag === "meta" || tag === "link") return `<${tag}${a}>`;
      const body = tag === "script" ? children : escapeText(children ?? "");
      return `<${tag}${a}>${body}</${tag}>`;
    })
    .join("\n    ");
}
