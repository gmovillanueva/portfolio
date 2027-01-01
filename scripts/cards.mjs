// Render share cards from the same route metadata, portrait, lettering and logo as the app.
import { readFileSync, existsSync, mkdirSync } from "node:fs";
import { createServer } from "vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { chromium } from "playwright";

const vite = await createServer({
  configFile: false,
  plugins: [react()],
  server: { middlewareMode: true, hmr: false, watch: null },
  appType: "custom",
});
const browser = await chromium.launch({
  executablePath: existsSync("/usr/bin/chromium")
    ? "/usr/bin/chromium"
    : undefined,
});
try {
  const { pages, origin } = await vite.ssrLoadModule("/src/seo.ts");
  const { heroASCII } = await vite.ssrLoadModule("/src/ascii.ts");
  const { default: Logo } = await vite.ssrLoadModule("/src/logo.tsx");
  const logo = renderToStaticMarkup(createElement(Logo, { width: 57 }));
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
  });
  const data = (path) => readFileSync(path).toString("base64");
  const fonts = [400, 700]
    .map(
      (weight) =>
        `@font-face{font-family:Jet;font-weight:${weight};src:url(data:font/woff2;base64,${data("node_modules/@fontsource/jetbrains-mono/files/jetbrains-mono-latin-" + weight + "-normal.woff2")})}`,
    )
    .join("");
  mkdirSync("public/images/social", { recursive: true });
  await page.setContent(`<!doctype html><style>
 ${fonts}
 *{box-sizing:border-box}
 body{margin:0;background:radial-gradient(ellipse at 80% 50%,#392643,#1f1926 65%);color:#fff;font:26px Jet;padding:24px}
 main{border:2px solid #ffe261;border-radius:18px;height:582px;padding:38px 54px;display:flex;flex-direction:column}
 header,footer{display:flex;align-items:center;gap:14px}
 header{font-weight:700}svg,b{color:#ffe261}
 i{background:#eb64b9;border-radius:50%;height:16px;width:16px;margin-left:auto;box-shadow: -30px 0 #ffe261,-60px 0 #74dfc4}
 section{display:grid;align-items:center;grid-template-columns:1fr 365px;gap:24px;flex:1}
 h1{font-size:58px;line-height:1.11;letter-spacing:-.065em;margin:0;text-wrap:balance}
 p{color:#74dfc4;font-size:24px;margin:20px 0 0}
 img{width:355px;height:355px;object-fit:cover;border:1px solid #eb64b9;border-radius:50%;background:#231c2c}
 pre{font:9.4px/1.17 Jet;color:#ffe261}
 footer{font-size:23px;color:#d9cedf}footer span{color:#74dfc4}
 </style><main><header>${logo}<div>will<b>@</b>newton</div><i></i></header>
 <section><div><h1></h1><p></p></div><img alt="" src="data:image/webp;base64,${data("public/images/portrait/will-640.webp")}"><pre hidden></pre></section>
 <footer><b>❯</b><span></span></footer></main>`);
  for (const [path, { headline, card }] of Object.entries(pages)) {
    await page.evaluate(
      async ({ headline, path, origin, heroASCII }) => {
        const get = (s) => document.querySelector(s);
        const cli = path === "/cli";
        const title = get("h1");
        title.textContent = headline;
        title.style.fontSize =
          path === "/"
            ? "106px"
            : cli
              ? "134px"
              : headline.length > 36
                ? "52px"
                : "78px";
        title.style.color = cli ? "#ffe261" : "white";
        get("p").textContent =
          path === "/"
            ? "Senior Software Engineer"
            : path.startsWith("/projects/")
              ? "William Newton · Case study"
              : cli
                ? "William Newton · Terminal portfolio"
                : "William Newton";
        get("footer span").textContent =
          new URL(origin).hostname + (path === "/" ? "" : path);
        get("pre").hidden = !cli;
        get("pre").textContent = heroASCII.trimEnd();
        get("img").hidden = cli;
        await document.fonts.ready;
        await get("img").decode();
        if (
          get("footer").getBoundingClientRect().bottom > 568 ||
          title.scrollWidth > title.clientWidth
        )
          throw Error("Card overflow at " + path);
      },
      { headline, path, origin, heroASCII },
    );
    await page.screenshot({ path: "public/images/social/" + card + ".png" });
  }
} finally {
  await browser.close();
  await vite.close();
}
