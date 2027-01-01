import assert from "node:assert/strict";
import { writeFile } from "node:fs/promises";
import start from "../dist/server/server.js";

async function render(path, accept) {
  const response = await start.fetch(
    new Request(new URL(path, "http://localhost"), { headers: { accept } }),
  );
  assert.equal(response.status, 200, path);
  assert.ok(response.headers.get("content-type")?.includes(accept), path);
  return response.text();
}

const begin = performance.now();
const sitemap = await render("/sitemap.xml", "application/xml");
const paths = new Set(
  Array.from(
    sitemap.matchAll(/<loc>([^<]+)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  ),
);
assert.ok(paths.has("/") && paths.has("/cli"));
paths.add("/gui");
const pages = {};
for (const path of paths) {
  const html = await render(path, "text/html");
  assert.match(html, /<\/html>/, path);
  pages[path] = html;
}
const output = JSON.stringify(pages);
await writeFile("dist/server/pages.json", output);
console.log(
  "Prerendered",
  paths.size,
  "pages in",
  Math.round(performance.now() - begin),
  "ms,",
  Buffer.byteLength(output),
  "bytes",
);
