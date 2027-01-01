import { test, expect, vi } from "vitest";
import { parseCommand, resolvePath, complete, suggest } from "../src/shell";
import { themes, DEFAULT_THEME } from "../src/allThemes";
import { usePreferences } from "../src/store";
import { imageProps } from "../src/images";
import { fallback } from "../src/content";

test("command parsing preserves case and separates whitespace", () => {
  expect(parseCommand("  echo   Hello\tWorld  ")).toMatchObject({
    cmd: "echo",
    arg: "Hello World",
    args: ["Hello", "World"],
  });
  expect(parseCommand("  ").command).toBe("");
  expect(suggest("proejcts")).toBe("projects");
});
test("paths stay in the simulated home directory and complete nested files", () => {
  expect(resolvePath("~/projects/willos", "../../../skills.txt")).toBe(
    "skills.txt",
  );
  expect(resolvePath("~/notes", "~/projects/./billing")).toBe(
    "projects/billing",
  );
  expect(
    complete(
      "cat ../notes/b",
      "~/projects",
      ["notes"],
      ["notes/billing.txt"],
      {},
    ),
  ).toEqual(["cat ../notes/billing.txt"]);
});
test("theme settings map to known palettes only", () => {
  const setItem = vi.fn();
  vi.stubGlobal("localStorage", { setItem });
  expect(themes[DEFAULT_THEME].color_12).toBe("#FFE261");
  const { changeTheme } = usePreferences.getState();
  changeTheme("dayTTF");
  changeTheme("constructor");
  expect(usePreferences.getState().theme).toBe("dayTTF");
  expect(setItem).toHaveBeenCalledExactlyOnceWith("theme", "dayTTF");
  changeTheme(DEFAULT_THEME);
});
test("only Contentful images request width and format variants", () => {
  const src = "https://images.ctfassets.net/space/photo.webp";
  expect(imageProps(src, "company").srcSet).toContain("w=88&fm=webp&q=85 88w");
  expect(imageProps(src, "project").srcSet).toContain("1440w");
  expect(imageProps("/images/archive/Logo_001.webp", "company")).toEqual({
    src: "/images/archive/Logo_001.webp",
  });
});
test("missing credentials bypass the CMS and preserve the archive", async () => {
  vi.resetModules();
  vi.stubEnv("CONTENTFUL_SPACE_ID", "");
  const request = vi.fn();
  vi.stubGlobal("fetch", request);
  const { load } = await import("../src/content.server");
  expect(await load()).toEqual(fallback);
  expect(request).not.toHaveBeenCalled();
});
test("a timed-out experience request preserves jobs while project data refreshes", async () => {
  vi.resetModules();
  vi.stubEnv("CONTENTFUL_SPACE_ID", "fixture");
  vi.stubEnv("CONTENTFUL_ACCESS_TOKEN", "fixture");
  const request = vi.fn(async (url: string) => {
    if (url.endsWith("experience"))
      throw new DOMException("Timed out", "TimeoutError");
    return Response.json({
      items: [{ fields: { projectTitle: "Example", technology: ["React"] } }],
    });
  });
  vi.stubGlobal("fetch", request);
  const { load } = await import("../src/content.server");
  const [first, second] = await Promise.all([load(), load()]);
  expect(request).toHaveBeenCalledTimes(2);
  expect(first).toBe(second);
  expect(first.jobs).toEqual(fallback.jobs);
  expect(first.projects.at(-1)?.name).toBe("Example");
});
