// Analytics events. No service is connected yet: events go to `window.dataLayer`
// (read by GA4 / Google Tag Manager if you add one) and to Vercel Analytics'
// `window.va` if that script is present. Without either, this does nothing.
//
// Events: video_play, plan_chosen, builder_opened, quote_sent, whatsapp_click,
// booking_opened, booking_sent.
export function track(name, props = {}) {
  if (typeof window === "undefined") return;
  try {
    window.dataLayer?.push({ event: name, ...props });
    window.gtag?.("event", name, props);
    window.va?.("event", { name, data: props });
  } catch {
    // analytics must never break the page
  }
}
