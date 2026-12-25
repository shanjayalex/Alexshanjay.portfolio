// ─────────────────────────────────────────────────────────────
// Every price on the site lives here. The plan cards, the plan builder,
// the price list, the landing pages and the structured data all read
// from this file, so they can never disagree. Prices are in US dollars.
// ─────────────────────────────────────────────────────────────

export const CURRENCY = "USD";
export const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

export type ItemKey = "shortClean" | "shortPremium" | "youtube" | "youtubeExtra" | "ad" | "thumbnail" | "extraFormat" | "extraRevision";

export const PRICES: Record<ItemKey, number> = {
  shortClean: 40,
  shortPremium: 60,
  youtube: 150,
  youtubeExtra: 40,
  ad: 90,
  thumbnail: 15,
  extraFormat: 10,
  extraRevision: 15,
};

// The price list, in the order it is shown.
export const PRICE_LIST: { key: ItemKey; name: string; detail: string }[] = [
  { key: "shortClean", name: "Reel / Short, clean edit", detail: "Up to 60 s. Pacing, captions, music, sound design, colour correction." },
  { key: "shortPremium", name: "Reel / Short, premium edit", detail: "Up to 60 s. Clean edit + animated text, motion graphics, full colour grade." },
  { key: "youtube", name: "YouTube video", detail: "Up to 10 finished minutes." },
  { key: "youtubeExtra", name: "Extra YouTube length", detail: "Each extra 5 finished minutes." },
  { key: "ad", name: "Ad or brand video", detail: "Up to 60 s." },
  { key: "thumbnail", name: "Thumbnail", detail: "One thumbnail design." },
  { key: "extraFormat", name: "Extra format", detail: "The same video in one more shape (9:16, 1:1, 16:9)." },
  { key: "extraRevision", name: "Extra revision round", detail: "Per video, after the 2 included rounds." },
];

export const INCLUDED = ["2 revision rounds per video", "Files ready to post"];

// 10% off when you book monthly with 4 or more videos.
export const MONTHLY_DISCOUNT = 0.1;
export const MONTHLY_MIN_VIDEOS = 4;

export type Speed = "standard" | "priority" | "rush";
export const SPEEDS: Record<Speed, { name: string; uplift: number; note: string }> = {
  standard: { name: "Standard", uplift: 0, note: "5–7 working days" },
  priority: { name: "Priority", uplift: 0.25, note: "Faster, +25%" },
  rush: { name: "Rush", uplift: 0.4, note: "Fastest, +40%" },
};

// YouTube length choices: up to 10 min is included, each step adds 5 min.
export const YOUTUBE_LENGTHS = [0, 1, 2, 3, 4].map((extra) => ({ extra, label: `Up to ${10 + extra * 5} min` }));

export type Mode = "monthly" | "oneoff";
export type Level = "clean" | "premium";

// What a client picks. Counts are per month for monthly plans.
export type Selection = {
  mode: Mode;
  shorts: number; // Reels / Shorts
  level: Level; // edit level for the Reels / Shorts
  youtube: number; // YouTube videos
  youtubeExtra: number; // extra 5-minute blocks per YouTube video
  ads: number; // ad or brand videos
  thumbnails: number;
  formats: number; // extra format versions
  revisions: number; // extra revision rounds
  speed: Speed;
};

export const EMPTY: Selection = {
  mode: "monthly",
  shorts: 0,
  level: "clean",
  youtube: 0,
  youtubeExtra: 0,
  ads: 0,
  thumbnails: 0,
  formats: 0,
  revisions: 0,
  speed: "standard",
};

export type Line = { key: ItemKey; label: string; qty: number; unit: number; amount: number };
export type Quote = {
  lines: Line[];
  videos: number;
  subtotal: number;
  discount: number;
  speedFee: number;
  total: number;
};

const roundTo5 = (n: number) => Math.round(n / 5) * 5;
const cents = (n: number) => Math.round(n * 100) / 100;

// Order: subtotal → 10% monthly discount (4+ videos) → delivery speed → round to the nearest $5.
export function quote(s: Selection): Quote {
  const shortKey: ItemKey = s.level === "premium" ? "shortPremium" : "shortClean";
  const raw: [ItemKey, string, number][] = [
    [shortKey, s.level === "premium" ? "Reels / Shorts, premium edit" : "Reels / Shorts, clean edit", s.shorts],
    ["youtube", "YouTube videos, up to 10 min", s.youtube],
    ["youtubeExtra", "Extra YouTube length (5 min blocks)", s.youtube * s.youtubeExtra],
    ["ad", "Ads or brand videos", s.ads],
    ["thumbnail", "Thumbnails", s.thumbnails],
    ["extraFormat", "Extra formats", s.formats],
    ["extraRevision", "Extra revision rounds", s.revisions],
  ];
  const lines = raw
    .filter(([, , qty]) => qty > 0)
    .map(([key, label, qty]) => ({ key, label, qty, unit: PRICES[key], amount: qty * PRICES[key] }));
  const videos = s.shorts + s.youtube + s.ads;
  const subtotal = lines.reduce((sum, l) => sum + l.amount, 0);
  const discount = s.mode === "monthly" && videos >= MONTHLY_MIN_VIDEOS ? cents(subtotal * MONTHLY_DISCOUNT) : 0;
  const afterDiscount = subtotal - discount;
  const speedFee = cents(afterDiscount * SPEEDS[s.speed].uplift);
  const total = roundTo5(afterDiscount + speedFee);
  return { lines, videos, subtotal, discount, speedFee, total };
}

// ─── Monthly plans ─────────────────────────────────────────────
// `price` is the fixed price on the card. `selection` is what "Customise"
// loads into the builder. When the builder holds exactly a plan's
// selection, the plan's fixed price is shown.
export type PlanId = "starter" | "growth" | "pro" | "custom";
export type Plan = { id: PlanId; name: string; price: number | null; summary: string; items: string[]; highlight?: boolean; selection: Selection };

// Content team packages: editing + Instagram management + design in one
// monthly price. Not built from the calculator (Instagram management has no
// unit price), so they're booked through the "Start a project" popup.
export type TeamPlan = { id: string; name: string; price: number; items: string[]; needs: string[] };
export const TEAM_PLANS: TeamPlan[] = [
  {
    id: "brand",
    name: "Brand",
    price: 3000,
    items: ["20 premium Reels or Shorts", "4 YouTube videos, up to 10 min", "Instagram management, 1 account", "8 posters or carousels", "4 thumbnails"],
    needs: ["Video editing", "Instagram management & growth", "Posters & social design"],
  },
  {
    id: "scale",
    name: "Scale",
    price: 4000,
    items: ["30 premium Reels or Shorts", "6 YouTube videos, up to 10 min", "Instagram management, 1 account", "12 posters or carousels", "6 thumbnails"],
    needs: ["Video editing", "Instagram management & growth", "Posters & social design"],
  },
  {
    id: "agency",
    name: "Agency",
    price: 5000,
    items: ["40 premium Reels or Shorts", "8 YouTube videos, up to 10 min", "Instagram management, 2 accounts", "16 posters or carousels", "8 thumbnails"],
    needs: ["Video editing", "Instagram management & growth", "Posters & social design"],
  },
  {
    id: "team",
    name: "Full team",
    price: 8000,
    items: ["60 premium Reels or Shorts", "12 YouTube videos, up to 10 min", "Instagram management, 3 accounts", "24 posters or carousels", "12 thumbnails", "Website build or refresh", "Priority delivery"],
    needs: ["Video editing", "Instagram management & growth", "Posters & social design", "Website"],
  },
];

export const PLANS: Plan[] = [
  {
    id: "starter",
    name: "Starter",
    price: 199,
    summary: "4 clean Reels/Shorts",
    items: ["4 Reels or Shorts, clean edit"],
    selection: { ...EMPTY, shorts: 4, level: "clean" },
  },
  {
    id: "growth",
    name: "Growth",
    price: 599,
    summary: "8 premium Reels/Shorts + 1 YouTube video",
    items: ["8 Reels or Shorts, premium edit", "1 YouTube video, up to 10 min"],
    highlight: true,
    selection: { ...EMPTY, shorts: 8, level: "premium", youtube: 1 },
  },
  {
    id: "pro",
    name: "Pro",
    price: 999,
    summary: "12 premium Reels/Shorts + 2 YouTube videos + 2 thumbnails",
    items: ["12 Reels or Shorts, premium edit", "2 YouTube videos, up to 10 min", "2 thumbnails"],
    selection: { ...EMPTY, shorts: 12, level: "premium", youtube: 2, thumbnails: 2 },
  },
  {
    id: "custom",
    name: "Custom",
    price: null,
    summary: "You choose",
    items: ["Pick any mix of videos", "Monthly or one-off", "Live estimate as you go"],
    selection: EMPTY,
  },
];

const KEYS = Object.keys(EMPTY) as (keyof Selection)[];
export const sameSelection = (a: Selection, b: Selection) => KEYS.every((k) => a[k] === b[k]);

// The plan whose selection this is, if any (never "custom").
export function matchingPlan(s: Selection): Plan | null {
  return PLANS.find((p) => p.price !== null && sameSelection(p.selection, s)) ?? null;
}

// What the client sees as the total: a plan's fixed price when the selection
// is exactly that plan, otherwise the calculated estimate.
export function displayTotal(s: Selection): { total: number; plan: Plan | null; q: Quote } {
  const q = quote(s);
  const plan = matchingPlan(s);
  return { total: plan?.price ?? q.total, plan, q };
}

// Cheapest single item, for "from $40" lines.
export const FROM_PRICE = Math.min(PRICES.shortClean, PRICES.youtube, PRICES.ad);

// ─── Share link ────────────────────────────────────────────────
// Short URL keys so a client can send the selection to a partner.
const URL_KEYS: Record<keyof Selection, string> = {
  mode: "m",
  shorts: "s",
  level: "l",
  youtube: "yt",
  youtubeExtra: "ytx",
  ads: "ad",
  thumbnails: "th",
  formats: "fx",
  revisions: "rv",
  speed: "sp",
};
const clampCount = (v: string | null, max = 60) => Math.min(max, Math.max(0, Math.floor(Number(v)) || 0));

export function toParams(s: Selection): URLSearchParams {
  const p = new URLSearchParams();
  for (const k of KEYS) if (s[k] !== EMPTY[k]) p.set(URL_KEYS[k], String(s[k]));
  p.set("builder", "1");
  return p;
}

export function fromParams(p: URLSearchParams): Selection | null {
  if (!p.has("builder")) return null;
  const plan = PLANS.find((x) => x.id === p.get("plan"));
  if (plan && p.size <= 2) return { ...plan.selection };
  const get = (k: keyof Selection) => p.get(URL_KEYS[k]);
  return {
    mode: get("mode") === "oneoff" ? "oneoff" : "monthly",
    shorts: clampCount(get("shorts")),
    level: get("level") === "premium" ? "premium" : "clean",
    youtube: clampCount(get("youtube")),
    youtubeExtra: clampCount(get("youtubeExtra"), YOUTUBE_LENGTHS.length - 1),
    ads: clampCount(get("ads")),
    thumbnails: clampCount(get("thumbnails")),
    formats: clampCount(get("formats")),
    revisions: clampCount(get("revisions")),
    speed: (["priority", "rush"].includes(get("speed") ?? "") ? get("speed") : "standard") as Speed,
  };
}
