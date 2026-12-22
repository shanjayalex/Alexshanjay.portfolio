import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { findPage } from "./lib/seo.js";
import ServicePage from "./pages/ServicePage.jsx";
import { track } from "./lib/track.js";

// One listener for every WhatsApp link on the site (nav, FAB, contact, pages).
// The plan builder's own WhatsApp send is counted as quote_sent instead.
document.addEventListener("click", (e) => {
  const a = e.target.closest?.('a[href*="wa.me/"]');
  if (!a || a.closest("#builder")) return;
  track("whatsapp_click", { from: a.dataset.track || a.closest("section[id]")?.id || "page", page: location.pathname });
});

const root = document.getElementById("root");
const page = findPage(location.pathname);
const app = <StrictMode>{page ? <ServicePage page={page} /> : <App />}</StrictMode>;

// Production HTML is pre-rendered (scripts/prerender.js), so hydrate it; dev renders fresh.
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);
