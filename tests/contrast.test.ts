import { test, expect } from "vitest";
import { themes } from "../src/allThemes";
import { contrast, palette } from "../src/contrast";

test("base text and accent colors meet 4.5:1 across themes", () => {
  expect(contrast("#FFFFFF", "#000000")).toBe(21);
  for (const theme of Object.values(themes)) {
    const colors = palette(theme);
    for (const [key, color] of Object.entries(colors)) {
      if (key !== "--bg")
        expect(
          contrast(color, theme.background),
          theme.name + " " + key,
        ).toBeGreaterThanOrEqual(4.5);
    }
  }
});
test("Laserwave colors are preserved", () => {
  const t = themes.laserwave;
  expect(Object.values(palette(t))).toEqual([
    t.background,
    t.foreground,
    t.color_12,
    t.color_02,
    t.color_13,
    t.color_03,
    t.color_16,
  ]);
});
