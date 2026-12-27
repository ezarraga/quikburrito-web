import assert from "node:assert/strict";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { test } from "node:test";
import { buildMenu, cloverConfigFromEnv, fetchCloverMenu } from "./clover.ts";

const inCategory = (...ids: string[]) => ({ elements: ids.map((id) => ({ id })) });

test("sorts categories and drops empty or deleted ones", () => {
  const menu = buildMenu(
    [
      { id: "b", name: "Bowls", sortOrder: 2 },
      { id: "a", name: "Burritos", sortOrder: 1 },
      { id: "empty", name: "Empty", sortOrder: 0 },
      { id: "gone", name: "Gone", sortOrder: 0, deleted: true },
    ],
    [
      { id: "1", name: "One", price: 1000, categories: inCategory("a", "b") },
      { id: "2", name: "Two", price: 1000, categories: inCategory("gone") },
    ],
  );
  assert.deepEqual(menu.map((c) => c.name), ["Burritos", "Bowls"]);
});

test("hides hidden and deleted items, keeps sold-out ones marked", () => {
  const [category] = buildMenu(
    [{ id: "a", name: "Burritos" }],
    [
      { id: "1", name: "Hidden", hidden: true, categories: inCategory("a") },
      { id: "2", name: "Deleted", deletedTime: 1, categories: inCategory("a") },
      { id: "3", name: "Sold out", available: false, price: 500, categories: inCategory("a") },
    ],
  );
  assert.deepEqual(category.items.map((i) => [i.name, i.soldOut]), [["Sold out", true]]);
});

test("shows a price only when it is fixed", () => {
  const [category] = buildMenu(
    [{ id: "a", name: "A" }],
    [
      { id: "1", name: "Fixed", price: 995, priceType: "FIXED", categories: inCategory("a") },
      { id: "2", name: "Variable", price: 0, priceType: "VARIABLE", categories: inCategory("a") },
    ],
  );
  assert.deepEqual(category.items.map((i) => i.price), [995, null]);
});

test("config is all or nothing", () => {
  assert.equal(cloverConfigFromEnv({}), null);
  assert.throws(() => cloverConfigFromEnv({ CLOVER_MERCHANT_ID: "m" }));
});

test("reads every page, sends the token, and throws on an error", async () => {
  const items = Array.from({ length: 1001 }, (_, i) => ({
    id: String(i),
    name: `Item ${i}`,
    price: i,
    categories: inCategory("a"),
  }));
  const server = createServer((req, res) => {
    const url = new URL(req.url!, "http://x");
    if (req.headers.authorization !== "Bearer good") return void res.writeHead(401).end();
    const offset = Number(url.searchParams.get("offset"));
    const elements = url.pathname.endsWith("/items")
      ? items.slice(offset, offset + 1000)
      : [{ id: "a", name: "A" }];
    res.end(JSON.stringify({ elements }));
  });
  await new Promise<void>((done) => server.listen(0, done));
  const baseUrl = `http://localhost:${(server.address() as AddressInfo).port}`;
  try {
    const menu = await fetchCloverMenu({ baseUrl, merchantId: "m", token: "good" });
    assert.equal(menu[0].items.length, 1001);
    await assert.rejects(fetchCloverMenu({ baseUrl, merchantId: "m", token: "bad" }), /401/);
  } finally {
    server.close();
  }
});
