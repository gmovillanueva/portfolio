import { expect, test } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { portfolio } from "../src/content";

test("both interfaces retain the career history and original artwork", () => {
  expect(portfolio.jobs.map((j) => j.company)).toEqual([
    "Texas Precious Metals",
    "Texas Precious Metals",
    "Lykkå Village",
    "Lykkå Village",
    "Texas A&M University",
  ]);
  const images = new Set<string>();
  for (const { image } of [...portfolio.projects, ...portfolio.jobs]) {
    if (!image) continue;
    expect(image).toMatch(/^\/images\/[\w./-]+$/);
    expect(existsSync("public" + image)).toBe(true);
    images.add(image);
  }
  for (const name of [
    "Logo_001.webp",
    "tam-logo.png",
    "TheDooList.png",
    "WilliamPortfolio.png",
    "Chi_Tech.png",
  ])
    expect(images.has("/images/archive/" + name)).toBe(true);
});

test("the checked-in résumé is a PDF", () => {
  expect(readFileSync("public/resume.pdf").subarray(0, 5).toString()).toBe(
    "%PDF-",
  );
});
