import type { ThemeInterface } from "./themeInterface";

function channels(hex: string) {
  return [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
}
function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((n) => {
    const c = n / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a: string, b: string) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}

// Retain the theme's original color whenever it already meets AA on its base.
function readable(color: string, base: string) {
  if (contrast(color, base) >= 4.5) return color;
  const target =
    contrast("#ffffff", base) > contrast("#000000", base) ? 255 : 0;
  const rgb = channels(color);
  for (let step = 1; step < 20; step++) {
    const candidate =
      "#" +
      rgb
        .map((n) =>
          Math.round(n + ((target - n) * step) / 20)
            .toString(16)
            .padStart(2, "0"),
        )
        .join("");
    if (contrast(candidate, base) >= 4.5) return candidate;
  }
  return target ? "#ffffff" : "#000000";
}
export function palette(t: ThemeInterface) {
  const text = (color: string) => readable(color, t.background);
  return {
    "--bg": t.background,
    "--fg": text(t.foreground),
    "--gold": text(t.color_12),
    "--pink": text(t.color_02),
    "--mint": text(t.color_13),
    "--green": text(t.color_03),
    "--white": text(t.color_16),
  };
}
