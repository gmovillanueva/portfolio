import assert from "node:assert/strict";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Hono } from "hono";

// Keep the benchmark offline even on machines configured for production.
process.env.CONTENTFUL_SPACE_ID = "fixture";
process.env.CONTENTFUL_ACCESS_TOKEN = "fixture";
let revision = "FixtureAlpha";
let requests = 0;
globalThis.fetch = async (url) => {
  const endpoint = new URL(url);
  assert.equal(endpoint.hostname, "cdn.contentful.com");
  requests++;
  const projects = endpoint.searchParams.get("content_type") === "projects";
  return Response.json({
    items: projects ? [{ fields: { projectTitle: revision } }] : [],
  });
};
const { default: start } = await import("../dist/server/server.js");
const dir = await mkdtemp(join(tmpdir(), "portfolio-render-"));
const ssr = new Hono();
ssr.all("*", (c) => start.fetch(c.req.raw));
const files = new Hono();
const filename = (path) => join(dir, encodeURIComponent(path) + ".html");
files.get("*", async (c) =>
  c.html(await readFile(filename(c.req.path), "utf8")),
);

async function read(app, path) {
  const response = await app.request(path, {
    headers: { accept: "text/html" },
  });
  assert.equal(response.status, 200, path);
  return response.text();
}
const now = Date.now;
try {
  const xml = await read(ssr, "/sitemap.xml");
  const paths = [
    ...new Set([
      "/gui",
      ...Array.from(
        xml.matchAll(/<loc>([^<]+)<\/loc>/g),
        (m) => new URL(m[1]).pathname,
      ),
    ]),
  ];
  assert.ok(paths.includes("/"));
  async function generate() {
    for (const path of paths) {
      const html = await read(ssr, path);
      assert.ok(html.includes(revision), path);
      await writeFile(filename(path), html);
      assert.equal(await read(files, path), html);
    }
  }
  const begin = performance.now();
  await generate();
  console.log(
    paths.length,
    "pages generated and verified in",
    (performance.now() - begin).toFixed(1),
    "ms",
  );
  const samples = new Map([
    [ssr, []],
    [files, []],
  ]);
  for (let round = 0; round < 22; round++) {
    for (const path of paths) {
      for (const app of round % 2 ? [files, ssr] : [ssr, files]) {
        const t = performance.now();
        const html = await read(app, path);
        const elapsed = performance.now() - t;
        assert.ok(html.includes(revision), path);
        if (round >= 2) samples.get(app).push(elapsed);
      }
    }
  }
  for (const [app, times] of samples) {
    times.sort((a, b) => a - b);
    const percentile = (p) => times[Math.ceil(times.length * p) - 1].toFixed(2);
    console.log(
      app === ssr ? "SSR" : "Prerender",
      times.length,
      "requests, p50",
      percentile(0.5),
      "ms, p95",
      percentile(0.95),
      "ms",
    );
  }
  assert.equal(requests, 2);
  revision = "FixtureBravo";
  assert.ok((await read(ssr, "/")).includes("FixtureAlpha"));
  const future = now() + 3601000;
  Date.now = () => future;
  for (const path of paths) {
    const live = await read(ssr, path);
    assert.ok(live.includes(revision) && !live.includes("FixtureAlpha"), path);
    const old = await read(files, path);
    assert.ok(old.includes("FixtureAlpha") && !old.includes(revision), path);
  }
  assert.equal(requests, 4);
  await generate();
  console.log(
    "After cache expiry all SSR pages refreshed. Static pages required regeneration.",
  );
} finally {
  Date.now = now;
  await rm(dir, { recursive: true, force: true });
}
