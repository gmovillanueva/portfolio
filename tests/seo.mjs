import { test } from "node:test";
import assert from "node:assert/strict";
import sharp from "sharp";
const base = process.env.TEST_URL || "http://localhost:3000/";
const origin = new URL(process.env.VITE_SITE_URL || "https://willnewton.tech")
  .origin;
async function read(path) {
  const result = await fetch(new URL(path, base));
  assert.equal(result.status, 200, path);
  return result;
}
test("Crawler files, canonical routes and share cards agree on the server", async () => {
  const robots = await (await read("/robots.txt")).text();
  assert.ok(robots.includes("Sitemap: " + origin + "/sitemap.xml"));
  const sitemap = await (await read("/sitemap.xml")).text();
  const urls = Array.from(
    sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => m[1],
  );
  const paths = [
    "/",
    "/cli",
    "/resume",
    "/uses",
    "/diagrams",
    "/journal",
    "/talk",
    "/projects/workers",
    "/projects/storefront",
    "/projects/billing",
    "/projects/agents",
    "/projects/integration",
    "/projects/releases",
    "/projects/willos",
  ];
  assert.deepEqual(urls.sort(), paths.map((p) => origin + p).sort());
  const cards = new Set();
  for (const path of [...paths, "/gui"]) {
    const html = await (await read(path + "?theme=laserwave")).text();
    const head = html.split("</head>")[0];
    const canonical = origin + (path === "/gui" ? "/" : path);
    assert.equal(head.match(/rel="canonical"/g)?.length, 1);
    assert.ok(head.includes('rel="canonical" href="' + canonical + '"'));
    assert.ok(head.includes('property="og:url" content="' + canonical + '"'));
    const image = head.match(/property="og:image" content="([^"]+)"/)?.[1];
    assert.equal(new URL(image).origin, origin);
    assert.ok(head.includes('name="twitter:image" content="' + image + '"'));
    assert.match(head, /name="description" content="[^"]+"/);
    const file = await read(new URL(image).pathname);
    const { width, height } = await sharp(await file.arrayBuffer()).metadata();
    assert.deepEqual([width, height], [1200, 630]);
    cards.add(image);
  }
  assert.equal(cards.size, paths.length);
});
test("Every portrait variant is a smaller square WebP", async () => {
  for (const w of [320, 400, 640, 800, 1200]) {
    const bytes = await (
      await read("/images/portrait/will-" + w + ".webp")
    ).arrayBuffer();
    const { width, height, format } = await sharp(bytes).metadata();
    assert.deepEqual([width, height, format], [w, w, "webp"]);
    assert(bytes.byteLength < 120000);
  }
});
