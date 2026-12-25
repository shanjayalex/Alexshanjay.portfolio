// Turns a plan-builder selection into a readable message, and sends it.
import { profile, remote } from "../data/content.js";
import { displayTotal, MONTHLY_DISCOUNT, SPEEDS, usd, YOUTUBE_LENGTHS } from "../data/pricing.ts";

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// One line per thing picked, in plain English.
export function describe(s) {
  const lines = [];
  if (s.shorts) lines.push(`${plural(s.shorts, "Reel/Short", "Reels/Shorts")}, ${s.level} edit (up to 60 s)`);
  if (s.youtube) lines.push(`${plural(s.youtube, "YouTube video", "YouTube videos")}, ${YOUTUBE_LENGTHS[s.youtubeExtra].label.toLowerCase()} each`);
  if (s.ads) lines.push(`${plural(s.ads, "ad or brand video", "ads or brand videos")} (up to 60 s)`);
  if (s.thumbnails) lines.push(plural(s.thumbnails, "thumbnail", "thumbnails"));
  if (s.formats) lines.push(plural(s.formats, "extra format", "extra formats"));
  if (s.revisions) lines.push(plural(s.revisions, "extra revision round", "extra revision rounds"));
  return lines;
}

export function message(s, details, shareUrl) {
  const { total, plan, q } = displayTotal(s);
  const per = s.mode === "monthly" ? " a month" : "";
  const out = [
    `Hi ${profile.name.split(" ")[0]}, I'd like a quote.`,
    "",
    `Plan: ${plan ? plan.name : "Custom"} (${s.mode === "monthly" ? "monthly" : "one-off"})`,
    ...describe(s).map((l) => `- ${l}`),
    `Delivery: ${SPEEDS[s.speed].name} (${SPEEDS[s.speed].note})`,
    "",
    `Estimate: ${usd(total)}${per}`,
  ];
  if (!plan && q.discount) out.push(`(includes ${Math.round(MONTHLY_DISCOUNT * 100)}% monthly discount, you save ${usd(Math.round(q.discount))}${per})`);
  out.push("");
  if (details.name) out.push(`Name: ${details.name}`);
  if (details.email) out.push(`Email: ${details.email}`);
  if (details.country) out.push(`Country: ${details.country}`);
  if (details.link) out.push(`Footage / reference: ${details.link}`);
  if (details.note) out.push("", details.note);
  if (shareUrl) out.push("", `My selection: ${shareUrl}`);
  return out.join("\n");
}

export const whatsappUrl = (text) => `${profile.whatsapp}?text=${encodeURIComponent(text)}`;

export const mailtoUrl = (text, subject) => `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(text)}`;

export const formReady = () => Boolean(remote.form?.key);

// Posts to Web3Forms or Formspree. Resolves { ok: true } only when the
// service confirms it received the message.
export async function sendForm({ subject, text, details, honeypot, from = "alexshanjay.live plan builder" }) {
  const { service, key } = remote.form ?? {};
  if (!key) return { ok: false, reason: "not-set-up" };
  const body = {
    subject,
    name: details.name,
    email: details.email,
    country: details.country,
    link: details.link,
    message: text,
  };
  try {
    if (service === "formspree") {
      const res = await fetch(`https://formspree.io/f/${encodeURIComponent(key)}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...body, _subject: subject, _replyto: details.email, _gotcha: honeypot }),
      });
      return res.ok ? { ok: true } : { ok: false, reason: "rejected" };
    }
    const res = await fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ ...body, access_key: key, from_name: from, replyto: details.email, botcheck: honeypot }),
    });
    const json = await res.json().catch(() => ({}));
    return res.ok && json.success ? { ok: true } : { ok: false, reason: "rejected" };
  } catch {
    return { ok: false, reason: "network" };
  }
}
