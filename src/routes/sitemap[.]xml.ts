import { createFileRoute } from "@tanstack/react-router";
import { pages, origin } from "../seo";
export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: () =>
        new Response(
          `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.keys(pages)
  .map((path) => `  <url><loc>${origin}${path}</loc></url>`)
  .join("\n")}
</urlset>`,
          { headers: { "Content-Type": "application/xml; charset=utf-8" } },
        ),
    },
  },
});
