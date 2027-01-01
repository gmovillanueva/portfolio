import assert from "node:assert/strict";
import { Hono } from "hono";
import { app as built } from "../server.mjs";
import start from "../dist/server/server.js";

const ssr = new Hono();
ssr.all("*", (c) => start.fetch(c.req.raw));
async function read(app, path) {
  const response = await app.request(path, {
    headers: { accept: "text/html" },
  });
  assert.equal(response.status, 200, path);
  assert.equal(
    response.headers.get("x-render-mode"),
    app === built && !path.includes("?") ? "prerender" : null,
    path,
  );
  return response.text();
}
const xml = await (await built.request("/sitemap.xml")).text();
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
for (const path of paths) {
  const snapshot = await read(built, path);
  const live = await read(ssr, path);
  const title = (html) => html.match(/<title>.*?<\/title>/)?.[0];
  assert.ok(title(snapshot), path);
  assert.equal(title(snapshot), title(live), path);
}
await read(built, "/cli?command=neofetch");
await read(built, "/gui?theme=laserwave");
const samples = new Map([
  [ssr, []],
  [built, []],
]);
for (let round = 0; round < 22; round++) {
  for (const path of paths) {
    for (const app of round % 2 ? [built, ssr] : [ssr, built]) {
      const t = performance.now();
      const html = await read(app, path);
      const elapsed = performance.now() - t;
      assert.ok(html.includes("</html>"), path);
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
