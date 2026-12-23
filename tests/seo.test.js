import test from "node:test";
import assert from "node:assert/strict";
import { pages, legacyRedirects, seoForPath, schemaForPage, siteUrl } from "../src/seo.js";

test("every public route has distinct metadata and a self-canonical", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of Object.keys(pages)) {
    const page = seoForPath(path);
    assert.equal(page.canonical, siteUrl + path);
    assert.equal(page.robots, "index,follow");
    assert.ok(page.title && page.description && page.image && page.heading);
    assert.ok(!titles.has(page.title), path);
    assert.ok(!descriptions.has(page.description), path);
    titles.add(page.title); descriptions.add(page.description);
  }
});

test("legacy aliases map to the real project pages; private and missing pages are noindex", () => {
  for (const [alias, route] of Object.entries(legacyRedirects)) assert.equal(seoForPath(alias).canonical, siteUrl + route);
  assert.equal(seoForPath("/CONTACT/").canonical, siteUrl + "/contact");
  for (const route of ["/admin/leads", "/not-a-route", "/%"]) {
    const page = seoForPath(route);
    assert.equal(page.robots, "noindex,nofollow");
    assert.equal(page.canonical, undefined);
    assert.equal(schemaForPage(page), null);
  }
});

test("schema graph uses one organization, relevant page and ordered breadcrumbs", () => {
  for (const path of Object.keys(pages)) {
    const page = seoForPath(path);
    const graph = schemaForPage(page)["@graph"];
    assert.equal(graph.filter(item => item["@type"] === "Organization").length, 1);
    assert.equal(graph.filter(item => item["@type"] === "WebPage").length, 1);
    if (path !== "/") {
      const breadcrumb = graph.find(item => item["@type"] === "BreadcrumbList");
      assert.equal(breadcrumb.itemListElement.at(-1).item, page.canonical);
      assert.equal(breadcrumb.itemListElement[0].item, siteUrl + "/");
    } else assert.equal(graph.filter(item => item["@type"] === "Service").length, 5);
  }
});

