import regular from "@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2?url";
import "@fontsource/jetbrains-mono/latin-400.css";
import "@fontsource/jetbrains-mono/latin-700.css";
import "../style.css";
import { createRootRoute, HeadContent, Scripts } from "@tanstack/react-router";

import { z } from "zod";
import Portfolio from "../Portfolio";

export const Route = createRootRoute({
  validateSearch: z.object({ theme: z.string().optional().catch(undefined) }),
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
    ],
    links: [
      { rel: "icon", href: "/favicon.ico" },
      {
        rel: "preload",
        as: "font",
        type: "font/woff2",
        href: regular,
        crossOrigin: "anonymous",
      },
    ],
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
