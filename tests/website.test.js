import assert from "node:assert/strict";
import test from "node:test";
import {
  createBackstageClient, mapWithConcurrency, normalizeRoutePath, readSite, resolveCanonicalPageRoutes,
} from "@antlur/backstage/website";

test("website reads require credentials and one website before loading account pages", async () => {
  assert.throws(() => createBackstageClient({ accountId: "account" }), /BACKSTAGE_API_KEY/);
  for (const websites of [[], [{ id: "a" }, { id: "b" }]]) {
    const client = { website: { getWebsites: async () => websites } };
    await assert.rejects(readSite(client, () => assert.fail("unexpected read")), /exactly one Backstage website/);
  }
});

test("reads Headless pages by default and accepts a caller-owned page reader", async () => {
  const site = { id: "website" };
  const client = {
    website: {
      getWebsites: async () => [site],
      getWebsiteRoutes: async id => { assert.equal(id, site.id); return ["/"]; },
    },
    pages: { getHeadlessPages: async () => [{ id: "home" }] },
  };
  assert.deepEqual(await readSite(client), { website: site, pages: [{ id: "home" }], routePaths: ["/"] });
  assert.deepEqual((await readSite(client, async () => [{ id: "custom" }])).pages, [{ id: "custom" }]);
});

test("maps public pages by resolved ID and preserves non-page routes for the app", async () => {
  const pages = [{ id: "5", pathname: "/old" }, { id: "6", pathname: "/hidden" }];
  const page = { type: "page", meta: { type: "page", path: "/new" }, data: { id: 5 } };
  const result = await resolveCanonicalPageRoutes(["/new/", "/module"], pages,
    async path => path === "/module" ? { type: "module" } : page);
  assert.deepEqual(result.pages, [{ id: "5", pathname: "/new/" }]);
  assert.deepEqual(result.unhandledPaths, ["/module"]);
  assert.equal(pages[0].pathname, "/old");
  await assert.rejects(resolveCanonicalPageRoutes(["/other"], pages, async () => page), /different canonical/);
  assert.throws(() => normalizeRoutePath("/../other"), /safe absolute paths/);
});

test("bounded work preserves order and rejects invalid limits", async () => {
  let active = 0;
  let peak = 0;
  const values = await mapWithConcurrency([3, 2, 1], 2, async value => {
    peak = Math.max(peak, ++active);
    await Promise.resolve();
    active--;
    return value;
  });
  assert.equal(peak, 2);
  assert.deepEqual(values, [3, 2, 1]);
  await assert.rejects(mapWithConcurrency([1], 0, async value => value), RangeError);
});
