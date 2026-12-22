import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { seoPages } from "./data/content.js";
import { findPage, headTags, pagePath, tagsToHtml } from "./lib/seo.js";
import Route from "./pages/route.jsx";
import { articleIndexes, articles } from "./data/articles.js";

// Used at build time by scripts/prerender.js to bake every page into static HTML.
export const routes = ["/", ...[...seoPages, ...articleIndexes, ...articles].map((p) => pagePath(p))];

export function render(path = "/") {
  const page = findPage(path);
  return renderToString(<StrictMode><Route page={page} /></StrictMode>);
}

export function head(path = "/") {
  return tagsToHtml(headTags(findPage(path)));
}
