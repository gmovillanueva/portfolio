import { test, expect, vi } from "vitest";
import { parseCommand, resolvePath, complete, suggest } from "../src/shell";
import { themes, DEFAULT_THEME } from "../src/allThemes";
import { usePreferences } from "../src/store";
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
