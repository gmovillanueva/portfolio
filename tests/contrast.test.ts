import { test, expect } from "vitest";
import { themes } from "../src/allThemes";
import { contrast, palette } from "../src/contrast";

test("text and accents meet 4.5:1 on both page and panel backgrounds", () => {
  expect(contrast("#FFFFFF", "#000000")).toBe(21);
  for (const theme of Object.values(themes)) {
    const { "--bg": bg, "--panel": panel, ...colors } = palette(theme);
    for (const [key, color] of Object.entries(colors)) {
      for (const surface of [bg, panel])
        expect(
          contrast(color, surface),
          theme.name + " " + key + " on " + surface,
        ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
test("Laserwave colors are preserved", () => {
  const t = themes.laserwave;
  expect(palette(t)).toMatchObject({
    "--bg": t.background,
    "--fg": t.foreground,
    "--gold": t.color_12,
    "--pink": t.color_02,
    "--mint": t.color_13,
    "--green": t.color_03,
    "--white": t.color_16,
  });
  expect(contrast(t.color_04, t.background)).toBeGreaterThanOrEqual(4.5);
});
