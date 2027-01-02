import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import pages from "../dist/server/pages.json" with { type: "json" };

const base = new URL(process.env.TEST_URL || "http://localhost:3000");
const checked = new Map();
async function read(url) {
  const response = await fetch(url, {
    redirect: "manual",
    signal: AbortSignal.timeout(15000),
  });
  assert.equal(response.status, 200, url.href);
  const type = response.headers.get("content-type") || "";
  if (url.pathname === "/resume.pdf") {
    assert.match(type, /application\/pdf/);
    const pdf = await readFile("public/resume.pdf");
    assert.ok(
      pdf.equals(Buffer.from(await response.arrayBuffer())),
      "Wrong résumé revision",
    );
    return;
  }
  if (type.includes("text/html")) {
    const body = await response.text();
    assert.ok(body.includes('id="content"'), url.href);
    assert.equal(
      response.headers.get("x-render-mode"),
      url.search ? null : "prerender",
      url.href,
    );
    return body;
  }
  assert.ok((await response.arrayBuffer()).byteLength, url.href);
}
async function check(path, from = base) {
  const url = new URL(path, from);
  if (url.origin !== base.origin) return;
  const key = url.pathname + url.search;
  if (!checked.has(key)) checked.set(key, await read(url));
  const html = checked.get(key);
  if (url.hash)
    assert.ok(
      html?.includes('id="' + decodeURIComponent(url.hash.slice(1)) + '"'),
      "Missing anchor " + url.href,
    );
  return html;
}
for (const path of Object.keys(pages)) {
  const html = await check(path);
  assert.ok(html, path);
  for (const match of html.matchAll(
    /<(?:a|img|script|link)\b[^>]*?\s(?:href|src)="([^"]+)"/g,
  )) {
    await check(match[1].replaceAll("&amp;", "&"), new URL(path, base));
  }
}
for (const path of [
  ...["hero", "about", "experience", "projects", "contact"].map(
    (id) => "/gui#" + id,
  ),
  "/robots.txt",
  "/sitemap.xml",
  "/cli?command=neofetch",
  "/gui?theme=laserwave",
  "/resume.pdf",
])
  await check(path);
console.log(
  "Verified",
  Object.keys(pages).length,
  "pages and their internal links,",
  checked.size,
  "unique requests including assets and the résumé PDF.",
);
