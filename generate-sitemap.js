import { writeFile } from "node:fs/promises";
import { pages, siteUrl } from "./src/seo.js";
const escape = value => value.replace(/&/g, "&amp;");
const sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  Object.keys(pages).map(path => "  <url><loc>" + escape(siteUrl + path) + "</loc></url>").join("\n") + "\n</urlset>\n";
await writeFile("public/sitemap.xml", sitemap);
console.log("Canonical sitemap generated.");
