import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "../style.css";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import Portfolio from "../Portfolio";

const getContent = createServerFn({ method: "GET" }).handler(async () => {
  const { load } = await import("../content.server");
  return load();
});

export const Route = createRootRoute({
  validateSearch: z.object({ theme: z.string().optional().catch(undefined) }),
  loader: () => getContent(),
  staleTime: 3600000,
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "William Newton • Software Engineer" },
      {
        name: "description",
        content:
          "William Newton builds financial software, cloud infrastructure, and tools for checking AI coding agents. Explore his work in the GUI or the willos terminal.",
      },
    ],
    links: [{ rel: "icon", href: "/favicon.ico" }],
  }),
  shellComponent: Document,
  component: Portfolio,
  notFoundComponent: () => (
    <a href="/gui">Return to William Newton’s portfolio</a>
  ),
});
function Document({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}
