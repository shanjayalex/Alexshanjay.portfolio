import App from "../App.jsx";
import ArticlePage, { IndexPage } from "./ArticlePage.jsx";
import ServicePage from "./ServicePage.jsx";

// Picks the page component for a route found by findPage() in lib/seo.js.
export default function Route({ page }) {
  if (!page) return <App />;
  if (page.kind === "index") return <IndexPage page={page} />;
  if (page.kind) return <ArticlePage page={page} />;
  return <ServicePage page={page} />;
}
