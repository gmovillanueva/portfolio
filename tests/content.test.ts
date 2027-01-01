import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { existsSync } from "node:fs";
import { fallback } from "../src/content";

beforeEach(() => {
  vi.resetModules();
  vi.stubEnv("CONTENTFUL_SPACE_ID", "fixture");
  vi.stubEnv("CONTENTFUL_ACCESS_TOKEN", "fixture");
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("archive images and download exist without a CMS connection", () => {
  for (const item of [...fallback.projects, ...fallback.jobs]) {
    if (item.image) {
      expect(item.image).toMatch(/^\/images\//);
      expect(existsSync("public" + item.image)).toBe(true);
    }
  }
  expect(existsSync("public/resume.pdf")).toBe(true);
});

test("a stalled feed aborts without losing valid records or local images", async () => {
  const timeout = new AbortController();
  const deadline = vi
    .spyOn(AbortSignal, "timeout")
    .mockReturnValue(timeout.signal);
  const request = vi.fn(async (url: string, init: RequestInit) => {
    if (url.endsWith("experience")) {
      await new Promise((_, reject) =>
        init.signal!.addEventListener("abort", () =>
          reject(init.signal!.reason),
        ),
      );
    }
    return Response.json({
      items: [
        null,
        { fields: { projectTitle: 123 } },
        {
          fields: {
            projectTitle: "Portfolio",
            projectImage: { sys: { id: "asset" } },
          },
        },
        { fields: { projectTitle: "A new project" } },
      ],
      includes: { Asset: [{ sys: { id: "asset" }, fields: {} }] },
    });
  });
  vi.stubGlobal("fetch", request);
  const { load } = await import("../src/content.server");
  const result = load();
  expect(deadline).toHaveBeenCalledWith(5000);
  timeout.abort();
  const data = await result;
  expect(data.jobs).toEqual(fallback.jobs);
  expect(data.projects.at(-1)?.name).toBe("A new project");
  expect(data.projects.find((p) => p.name === "Portfolio")?.image).toBe(
    "/images/archive/WilliamPortfolio.png",
  );
});

test("failed collections retain their last response and retry independently", async () => {
  vi.useFakeTimers();
  let phase = 0;
  const request = vi.fn(async (url: string) => {
    if (url.endsWith("experience"))
      return Response.json({
        items: [
          { fields: { companyName: "Example", jobTitle: "Role " + phase } },
        ],
      });
    if (phase === 1) return new Response(null, { status: 503 });
    if (phase === 2)
      return Response.json({ items: [{ fields: { projectTitle: false } }] });
    return Response.json({
      items:
        phase === 0 ? [{ fields: { projectTitle: "Temporary project" } }] : [],
    });
  });
  vi.stubGlobal("fetch", request);
  const { load } = await import("../src/content.server");
  const first = await load();
  expect(first.projects.at(-1)?.name).toBe("Temporary project");
  phase = 1;
  vi.advanceTimersByTime(3600000);
  const refreshed = await load();
  expect(refreshed.projects).toEqual(first.projects);
  expect(refreshed.jobs.at(-1)?.title).toBe("Role 1");
  vi.advanceTimersByTime(59999);
  await load();
  expect(request).toHaveBeenCalledTimes(4);
  phase = 2;
  vi.advanceTimersByTime(1);
  expect((await load()).projects).toEqual(first.projects);
  phase = 3;
  vi.advanceTimersByTime(60000);
  const [recovered, other] = await Promise.all([load(), load()]);
  expect(recovered).toBe(other);
  expect(recovered.projects).toEqual(fallback.projects);
  expect(recovered.jobs).toEqual(refreshed.jobs);
  expect(request).toHaveBeenCalledTimes(6);
});
