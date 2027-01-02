import pages from "./dist/server/pages.json" with { type: "json" };

// Only redirect the old GUI hostname during a deliberate cutover.
// Keep the destination fixed even if the path resembles a network URL.
export function publicResponse(request, redirectGui) {
  if (!["GET", "HEAD"].includes(request.method)) return;
  const url = new URL(request.url);
  if (redirectGui && url.hostname === "gui.willnewton.tech") {
    const target = new URL("https://willnewton.tech/gui");
    if (url.pathname !== "/") target.pathname = url.pathname;
    target.search = url.search;
    return new Response(null, {
      status: 307,
      headers: { Location: target.href, "Cache-Control": "no-store" },
    });
  }
  if (url.search || !Object.hasOwn(pages, url.pathname)) return;
  return new Response(request.method === "HEAD" ? null : pages[url.pathname], {
    headers: {
      "Content-Type": "text/html; charset=UTF-8",
      "Cache-Control": "no-cache",
      "X-Render-Mode": "prerender",
    },
  });
}
