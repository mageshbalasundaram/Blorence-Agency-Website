import { readFile, writeFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import { pages, legacyRedirects, seoForPath, schemaForPage, siteUrl } from "../src/seo.js";

import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ServiceContent from "../src/Components/service/ServiceContent.js";
import { servicePaths } from "../src/serviceContent.js";
const dist = "dist";
const template = await readFile(join(dist, "index.html"), "utf8");
const marker = /<!-- route-seo:start -->[\s\S]*?<!-- route-seo:end -->/;
if (!marker.test(template)) throw new Error("Missing SEO marker in built index");

const esc = value => String(value).replace(/[&<>"']/g, character => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
const meta = (name, content, property = false) => '<meta data-rh="true" ' + (property ? "property" : "name") + '="' + name + '" content="' + esc(content) + '">';
const json = value => JSON.stringify(value).replace(/</g, "\\u003c");
const nav = ["/", "/services", "/portfolio", "/archive", "/about", "/contact", "/career"];

function createDocument(path) {
  const page = seoForPath(path);
  const tags = ['<title data-rh="true">' + esc(page.title) + '</title>', meta("robots", page.robots)];
  if (page.canonical) {
    tags.push(meta("description", page.description), '<link data-rh="true" rel="canonical" href="' + esc(page.canonical) + '">',
      meta("og:title", page.title, true), meta("og:description", page.description, true),
      meta("og:image", siteUrl + page.image, true), meta("og:url", page.canonical, true),
      meta("twitter:title", page.title), meta("twitter:description", page.description),
      meta("twitter:image", siteUrl + page.image),
      '<script data-rh="true" type="application/ld+json">' + json(schemaForPage(page)) + '</script>');
  }
  const links = [...new Set([...nav, ...(page.children ?? []), ...(page.parent ? [page.parent] : [])])];
  // Real, visible no-JavaScript alternative; never show content solely to bots.
  // The interactive React site and its styling are unchanged when JS runs.
  const fallback = page.canonical
    ? '<noscript><main><h1>' + esc(page.heading) + '</h1><p>' + esc(page.description) +
      '</p><p>Enable JavaScript for the interactive portfolio and contact form.</p><nav aria-label="Main navigation"><ul>' +
      links.map(link => '<li><a href="' + esc(link) + '">' + esc(pages[link].label) + '</a></li>').join("") +
      '</ul></nav><p><a href="mailto:blorencedesign@gmail.com">Email Blorence Design</a></p></main></noscript>'
    : '<noscript><main><h1>' + esc(page.title) + '</h1><p><a href="/">Return to the homepage</a></p></main></noscript>';
  const document = template.replace(marker, () => tags.join("\n    "));
  if (path === "/services" || servicePaths.includes(path)) {
    const markup = renderToStaticMarkup(React.createElement(ServiceContent,{path}));
    return document.replace('<div id="root"></div>', () => '<div id="root">' + markup + '</div>');
  }
  return document.replace("</body>", fallback + "\n  </body>");
}
await mkdir(join(dist, "_route-pages"), { recursive: true });
for (const path of Object.keys(pages)) {
  const target = path === "/" ? join(dist, "index.html") : join(dist, "_route-pages", path.slice(1) + ".html");
  await writeFile(target, createDocument(path));
}
for (const alias of Object.keys(legacyRedirects)) {
  await writeFile(join(dist, "_route-pages", alias.slice(1) + ".html"), createDocument(alias));
}
await writeFile(join(dist, "_route-pages", "admin-leads.html"), createDocument("/admin/leads"));
await writeFile(join(dist, "_route-pages", "404.html"), createDocument("/not-found"));
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  Object.keys(pages).map(path => "  <url><loc>" + esc(siteUrl + path) + "</loc></url>").join("\n") + "\n</urlset>\n";
await writeFile(join(dist, "sitemap.xml"), sitemap);
console.log("Built SEO documents for " + Object.keys(pages).length + " canonical public pages, contact alias, admin and 404.");
