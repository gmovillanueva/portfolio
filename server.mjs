import { serve } from "@hono/node-server";
import { serveStatic } from "@hono/node-server/serve-static";
import { Hono } from "hono";
import start from "./dist/server/server.js";

const app = new Hono();
app.use(
  "/assets/*",
  serveStatic({
    root: "./dist/client",
    onFound: (_, c) =>
      c.header("Cache-Control", "public, max-age=31536000, immutable"),
  }),
);
app.use("/images/*", serveStatic({ root: "./dist/client" }));
app.use("/svg/*", serveStatic({ root: "./dist/client" }));
app.use("/resume.pdf", serveStatic({ root: "./dist/client" }));
app.use("/favicon.ico", serveStatic({ root: "./dist/client" }));
app.all("*", (c) => start.fetch(c.req.raw));
serve({
  fetch: app.fetch,
  port: Number(process.env.PORT || 3000),
  hostname: process.env.HOST || "0.0.0.0",
});
