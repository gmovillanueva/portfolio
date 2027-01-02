import assert from "node:assert/strict";
import { test } from "node:test";
import { existsSync } from "node:fs";
test(
  "GUI hostname cutover redirects only safe requests and can roll back",
  { skip: !existsSync("dist/server/pages.json") },
  async () => {
    const { publicResponse } = await import("../delivery.mjs");
    const old = "https://gui.willnewton.tech";
    const live = "https://willnewton.tech";
    for (const [source, dest] of [
      ["/", "/gui"],
      ["/?theme=laserwave", "/gui?theme=laserwave"],
      ["/resume.pdf", "/resume.pdf"],
      ["/cli?command=about", "/cli?command=about"],
      ["//elsewhere.example/", "//elsewhere.example/"],
    ]) {
      const request = new Request(old + source);
      const redirect = publicResponse(request, true);
      assert.equal(redirect.status, 307);
      assert.equal(redirect.headers.get("location"), live + dest);
      assert.equal(redirect.headers.get("cache-control"), "no-store");
      assert.ok(!publicResponse(request, false)?.headers.has("location"));
    }
    assert.equal(
      publicResponse(new Request(old, { method: "POST" }), true),
      undefined,
    );
    assert.equal(publicResponse(new Request(live + "/gui"), true).status, 200);
    assert.equal(
      publicResponse(new Request(old, { method: "HEAD" }), true).status,
      307,
    );
  },
);
