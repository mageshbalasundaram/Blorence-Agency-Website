import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { pages, legacyRedirects, seoForPath, schemaForPage, siteUrl } from "../src/seo.js";

import { servicePaths } from "../src/serviceContent.js";

test("built documents expose metadata, schema and an accessible fallback without JavaScript", async () => {
  for (const path of Object.keys(pages)) {
    const html = await readFile(path === "/" ? "dist/index.html" : "dist/_route-pages/" + path.slice(1) + ".html", "utf8");
    assert.equal((html.match(/<title(?:\s|>)/g) ?? []).length, 1, path);
    assert.equal((html.match(/name="description"/g) ?? []).length, 1, path);
    assert.equal((html.match(/rel="canonical"/g) ?? []).length, 1, path);
    const page = seoForPath(path);
    assert.ok(html.includes('href="' + page.canonical.replace(/&/g, "&amp;") + '"'), path);
    const schema = html.match(/<script data-rh="true" type="application\/ld\+json">([^<]+)<\/script>/);
    assert.ok(schema, path);
    assert.deepEqual(JSON.parse(schema[1]), schemaForPage(page));
    if (path === "/services" || servicePaths.includes(path)) {
      assert.ok(html.includes('<main class="bd-service-page">'), path);
      assert.ok(html.includes("Discuss your project"), path);
      assert.ok(html.includes('href="/contact"'), path);
      assert.ok(html.includes("Frequently asked questions") || path === "/services", path);
    } else assert.ok(html.includes("<noscript><main><h1>"), path);
  }
  const sitemap = await readFile("dist/sitemap.xml", "utf8");
  assert.equal((sitemap.match(/<loc>/g) ?? []).length, Object.keys(pages).length);
  assert.ok(!sitemap.includes("/contact-us") && !sitemap.includes("/admin/"));
  for (const file of ["admin-leads.html", "404.html"]) {
    const html = await readFile("dist/_route-pages/" + file, "utf8");
    assert.ok(html.includes('name="robots" content="noindex,nofollow"'));
    assert.ok(!html.includes('rel="canonical"'));
  }
});
