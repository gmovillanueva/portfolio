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

function mix(color: string, base: string, amount: number) {
  const bg = channels(base);
  return (
    "#" +
    channels(color)
      .map((n, i) =>
        Math.round(bg[i] + (n - bg[i]) * amount)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

// Use one text palette across the page and raised panels.
export function palette(t: ThemeInterface) {
  const bg = t.background;
  const target =
    contrast("#ffffff", bg) > contrast("#000000", bg) ? "#ffffff" : "#000000";
  const tint = mix(t.foreground, bg, 0.04);
  const panel = contrast(target, tint) >= 4.5 ? tint : bg;
  function text(color: string) {
    for (let step = 0; step < 20; step++) {
      const candidate = step ? mix(target, color, step / 20) : color;
      if (contrast(candidate, bg) >= 4.5 && contrast(candidate, panel) >= 4.5)
        return candidate;
    }
    return target;
  }
  return {
    "--bg": bg,
    "--panel": panel,
    "--muted": text(mix(t.foreground, bg, 0.78)),
    "--fg": text(t.foreground),
    "--gold": text(t.color_12),
    "--pink": text(t.color_02),
    "--mint": text(t.color_13),
    "--green": text(t.color_03),
    "--white": text(t.color_16),
  };
}
