export const portraitSources = [320, 400, 640, 800, 1200]
  .map((w) => `/images/portrait/will-${w}.webp ${w}w`)
  .join(", ");
export function imageProps(original: string, kind: "company" | "project") {
  if (!original.startsWith("https://images.ctfassets.net/"))
    return { src: original };
  const company = kind === "company";
  const widths = company ? [44, 88, 132] : [320, 520, 800, 1040, 1440];
  function source(width: number) {
    const url = new URL(original);
    url.searchParams.set("w", String(width));
    url.searchParams.set("fm", "webp");
    url.searchParams.set("q", "85");
    return url.href;
  }
  return {
    src: source(company ? 88 : 800),
    srcSet: widths.map((w) => source(w) + " " + w + "w").join(", "),
    sizes: company
      ? "44px"
      : "(max-width: 760px) 82vw, (max-width: 1333px) 40vw, 502px",
  };
}
