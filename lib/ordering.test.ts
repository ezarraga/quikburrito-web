import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import { createFakeClover } from "../scripts/fake-clover.ts";
import { addLine, cartProblem, unitPrice } from "./cart.ts";
import { fetchCloverMenu } from "./clover.ts";
import { isOpen } from "./order-hours.ts";
import { getQuote, parseLines, parseOrder, placeOrder, type OrderRequest } from "./ordering.ts";
import { orderingConfigFromEnv, type OrderingConfig } from "./ordering-config.ts";

const fake = createFakeClover();
let config: OrderingConfig;

const env = {
  ORDERING_ENABLED: "true",
  CLOVER_MERCHANT_ID: "m",
  CLOVER_API_TOKEN: "test-token",
  CLOVER_ECOMMERCE_PUBLIC_KEY: "test-public",
  CLOVER_ECOMMERCE_PRIVATE_KEY: "test-private",
  CLOVER_PICKUP_ORDER_TYPE_ID: "pickup",
};

before(async () => {
  await new Promise<void>((done) => fake.server.listen(0, done));
  const { port } = fake.server.address() as AddressInfo;
  config = orderingConfigFromEnv({ ...env, CLOVER_API_BASE_URL: `http://localhost:${port}` })!;
});
after(() => {
  fake.server.closeAllConnections();
  fake.server.close();
});
beforeEach(() => {
  fake.orders.clear();
  fake.printed.length = 0;
  Object.assign(fake.fail, { print: false, label: false, pay: undefined });
});

// Two steak burritos: (14.50 + 1.50) x 2 = 32.00, plus the fake's 10% tax.
const lines = [{ itemId: "Regular Burrito", optionIds: ["steak"], quantity: 2 }];
const order = (changes: Partial<OrderRequest> = {}): OrderRequest => ({
  lines,
  customer: { name: "Ana", phone: "4805550100", email: "ana@example.com", note: "No onions" },
  cardToken: `clv_${crypto.randomUUID()}`,
  expectedTotal: 3520,
  attemptId: crypto.randomUUID(),
  ...changes,
});
const place = (changes?: Partial<OrderRequest>) => placeOrder(config, order(changes), "203.0.113.5");

test("quotes the subtotal, tax and total", async () => {
  assert.deepEqual(await getQuote(config, lines), { subtotal: 3200, taxAndFees: 320, total: 3520 });
});

test("creates, charges, labels and prints an order", async () => {
  const result = await place();
  assert.equal(result.status, "placed");
  const [saved] = fake.orders.values();
  assert.deepEqual(saved.payments, [3520]);
  assert.equal(saved.title, "Web: Ana");
  assert.equal(saved.note, "PICKUP for Ana, 4805550100\nNo onions");
  assert.deepEqual(fake.printed, [saved.id]);
});

test("a declined card leaves no order and prints nothing", async () => {
  const result = await place({ cardToken: "clv_declined" });
  assert.equal(result.status, "problem");
  assert.equal(fake.orders.size, 0);
  assert.equal(fake.printed.length, 0);
});

test("doesn't charge when the total differs from what the customer saw", async () => {
  const result = await place({ expectedTotal: 3000 });
  assert.equal(result.status === "problem" && result.quote?.total, 3520);
  assert.equal(fake.orders.size, 0);
});

test("treats a charge as paid when only the answer was lost", async () => {
  fake.fail.pay = "drop-after-charge";
  assert.equal((await place()).status, "placed");
  assert.equal(fake.printed.length, 1);
});

test("doesn't claim success or failure when the payment can't be confirmed", async () => {
  fake.fail.pay = "drop";
  assert.equal((await place()).status, "unconfirmed");
  assert.equal(fake.printed.length, 0);
});

test("a rejected payment key isn't blamed on the customer's card", async () => {
  fake.fail.pay = "bad-key";
  const result = await place();
  assert.match(result.status === "problem" ? result.message : "", /can't take cards/);
  assert.equal(fake.orders.size, 0);
});

test("reports a paid order whose ticket didn't print", async () => {
  fake.fail.print = true;
  const result = await place();
  assert.equal(result.status === "placed" && result.ticketSent, false);
});

test("removes the order when it can't be labelled", async () => {
  fake.fail.label = true;
  await assert.rejects(place());
  assert.equal(fake.orders.size, 0);
});

test("refuses sold-out items and missing, extra, sold-out or unknown choices", async () => {
  const menu = await fetchCloverMenu(config.clover);
  const problem = (itemId: string, optionIds: string[]) =>
    cartProblem(menu, [{ itemId, optionIds, quantity: 1 }]);
  assert.equal(problem("Regular Burrito", ["chicken"]), null);
  assert.equal(problem("Horchata", []), null);
  assert.match(problem("Pizza Birria", ["chicken"])!, /sold out/);
  assert.match(problem("Regular Burrito", [])!, /Choose one/);
  assert.match(problem("Regular Burrito", ["chicken", "steak"])!, /up to 1/);
  assert.match(problem("Regular Burrito", ["carnitas"])!, /sold out/);
  assert.match(problem("Horchata", ["steak"])!, /changed/);
  assert.match(problem("Nope", [])!, /no longer/);
  assert.match(cartProblem(menu, [])!, /empty/);
  assert.match(cartProblem(menu, [{ itemId: "Horchata", optionIds: [], quantity: 31 }])!, /up to 30/);
});

test("adds option prices and folds identical lines", async () => {
  const menu = await fetchCloverMenu(config.clover);
  const item = menu.flatMap((c) => c.items).find((i) => i.id === "Regular Burrito")!;
  assert.equal(unitPrice(item, ["steak", "guac"]), 1800);
  const once = [{ itemId: "a", optionIds: ["x", "y"], quantity: 1 }];
  assert.equal(addLine(once, { itemId: "a", optionIds: ["y", "x"], quantity: 2 })[0].quantity, 3);
});

test("rejects malformed orders", () => {
  assert.ok(!("message" in parseOrder(order())));
  assert.equal(parseLines([{ itemId: "a", optionIds: [], quantity: 0 }]), null);
  assert.equal(parseLines([{ itemId: "a", optionIds: ["x", "x"], quantity: 1 }]), null);
  assert.equal(parseLines([{ itemId: "a", optionIds: [], quantity: 1.5 }]), null);
  assert.equal(parseLines("nope"), null);
  assert.ok("message" in parseOrder(null));
  assert.ok("message" in parseOrder(order({ cardToken: "4242424242424242" })));
  const customer = order().customer;
  assert.ok("message" in parseOrder(order({ customer: { ...customer, phone: "555" } })));
  assert.ok("message" in parseOrder(order({ customer: { ...customer, email: "ana" } })));
});

test("is off by default, strict once on, and never mixes test and live", () => {
  assert.equal(orderingConfigFromEnv({ ...env, ORDERING_ENABLED: "" }), null);
  assert.throws(() => orderingConfigFromEnv({ ...env, CLOVER_ECOMMERCE_PRIVATE_KEY: "" }));
  assert.throws(() => orderingConfigFromEnv({ ...env, CLOVER_API_BASE_URL: "https://example.com" }));
  const live = orderingConfigFromEnv(env)!;
  assert.equal(live.isTest, false);
  assert.equal(live.ecommerceUrl, "https://scl.clover.com");
  const sandbox = orderingConfigFromEnv({ ...env, CLOVER_API_BASE_URL: "https://apisandbox.dev.clover.com" })!;
  assert.equal(sandbox.isTest, true);
  assert.match(sandbox.ecommerceUrl + sandbox.sdkUrl, /sandbox.*sandbox/);
});

test("follows the restaurant's clock", () => {
  const hours = { timeZone: "America/Phoenix", days: [2, 3, 4, 5, 6], opens: 9, closes: 20 };
  assert.equal(isOpen(hours, new Date("2026-12-26T16:00:00Z")), true); // Saturday 9 am
  assert.equal(isOpen(hours, new Date("2026-12-26T15:59:00Z")), false);
  assert.equal(isOpen(hours, new Date("2026-12-27T02:59:00Z")), true); // Saturday 7:59 pm
  assert.equal(isOpen(hours, new Date("2026-12-27T03:00:00Z")), false);
  assert.equal(isOpen(hours, new Date("2026-12-27T18:00:00Z")), false); // Sunday
});
