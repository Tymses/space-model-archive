import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL("../" + path, import.meta.url), "utf8");
const homepage = "https://tymses.github.io/space-model-archive/";

test("homepage exposes a descriptive title, description and canonical URL", () => {
  const html = read("index.html");
  assert.match(html, /<title>SPACEMESHER – Space 3D Models for 3D Printing<\/title>/);
  assert.match(html, /<meta name="description" content="Discover a curated archive of 3D space models:[^"]{40,160}">/);
  assert.match(html, new RegExp('<link rel="canonical" href="' + homepage.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + '">'));
  assert.doesNotMatch(html, /<meta\s+name="robots"\s+content="[^"]*noindex/i);
});

test("homepage provides explicit crawl and social-preview metadata", () => {
  const html = read("index.html");
  assert.match(html, /<meta name="robots" content="index,follow,max-image-preview:large">/);
  assert.match(html, /<meta property="og:type" content="website">/);
  assert.match(html, /<meta property="og:site_name" content="SPACEMESHER">/);
  assert.match(html, /<meta property="og:url" content="https:\/\/tymses\.github\.io\/space-model-archive\/">/);
  assert.match(html, /<meta property="og:title" content="SPACEMESHER – Space 3D Models for 3D Printing">/);
  assert.match(html, /<meta property="og:description" content="Discover a curated archive/);
  assert.match(html, /<meta name="twitter:card" content="summary">/);
});

test("robots.txt allows public crawlers and advertises the sitemap", () => {
  const robots = read("robots.txt");
  assert.match(robots, /^User-agent: \*$/m);
  assert.match(robots, /^Allow: \/$/m);
  assert.match(robots, new RegExp("^Sitemap: " + homepage.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "sitemap\\.xml$", "m"));
});

test("sitemap is valid XML structure and contains only the canonical homepage", () => {
  const sitemap = read("sitemap.xml");
  assert.match(sitemap, /^<\?xml version="1\.0" encoding="UTF-8"\?>/);
  assert.match(sitemap, /<urlset xmlns="http:\/\/www\.sitemaps\.org\/schemas\/sitemap\/0\.9">/);
  assert.equal((sitemap.match(/<url>/g) || []).length, 1);
  assert.equal((sitemap.match(/<loc>/g) || []).length, 1);
  assert.ok(sitemap.includes("<loc>" + homepage + "</loc>"));
  assert.match(sitemap, /<lastmod>2026-12-08<\/lastmod>/);
  assert.match(sitemap, /<\/urlset>\s*$/);
});


test("Google Search Console verification file preserves the exact uploaded token", () => {
  assert.equal(read("google0dfcbaf5d8b49424.html"), "google-site-verification: google0dfcbaf5d8b49424.html");
});
