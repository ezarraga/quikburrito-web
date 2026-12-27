/**
 * A stand-in for Clover, for trying online ordering without an account:
 *
 *   npm run fake-clover                      (leave it running)
 *   npm run dev                              (with the settings it prints in .env.local)
 *
 * It has the starter menu, made-up choices and a made-up 10% tax. It only
 * covers the calls this site makes, and is no proof that real Clover agrees.
 */
import { createServer, type IncomingMessage, type Server } from "node:http";
import { pathToFileURL } from "node:url";
import { starterMenu } from "../content/starter-menu.ts";

type Line = { item: { id: string }; modifications?: { modifier: { id: string } }[] };
type Order = { id: string; total: number; title?: string; note?: string; payments: number[] };

const TAX = 0.1;

const modifierGroups = [
  {
    id: "meat",
    name: "Meat (sample)",
    minRequired: 1,
    maxAllowed: 1,
    modifiers: {
      elements: [
        { id: "chicken", name: "Chicken", price: 0 },
        { id: "steak", name: "Steak", price: 150 },
        { id: "carnitas", name: "Carnitas", price: 0, available: false },
      ],
    },
  },
  {
    id: "extras",
    name: "Extras (sample)",
    minRequired: 0,
    maxAllowed: 2,
    modifiers: {
      elements: [
        { id: "guac", name: "Guac", price: 200 },
        { id: "sour-cream", name: "Sour cream", price: 75 },
        { id: "extra-cheese", name: "Extra cheese", price: 100 },
      ],
    },
  },
];

const categories = starterMenu.map(({ id, name }, sortOrder) => ({ id, name, sortOrder }));
const items = starterMenu.flatMap((category) =>
  category.items.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price!,
    priceType: "FIXED",
    available: item.name !== "Pizza Birria",
    categories: { elements: [{ id: category.id }] },
    modifierGroups: {
      elements: ["Sides", "Drinks"].includes(category.name) ? [] : [{ id: "meat" }, { id: "extras" }],
    },
  })),
);

export type FakeClover = {
  server: Server;
  orders: Map<string, Order>;
  printed: string[];
  /** Set to make that step fail in a given way. */
  fail: { print?: boolean; label?: boolean; pay?: "drop" | "drop-after-charge" | "bad-key" };
};

export function createFakeClover(): FakeClover {
  const orders = new Map<string, Order>();
  const printed: string[] = [];
  const fail: FakeClover["fail"] = {};
  const usedTokens = new Set<string>();
  let lastOrder = 0;

  const server = createServer(async (req, res) => {
    const { pathname, searchParams } = new URL(req.url!, "http://localhost");
    const reply = (status: number, body: unknown) =>
      res.writeHead(status, { "Content-Type": "application/json" }).end(JSON.stringify(body));

    if (pathname === "/sdk.js") {
      return void res.writeHead(200, { "Content-Type": "text/javascript" }).end(BROWSER_SDK);
    }

    const pay = pathname.match(/^\/v1\/orders\/(\w+)\/pay$/);
    if (pay) {
      const body = await readJson(req);
      const order = orders.get(pay[1]);
      if (fail.pay === "drop") return void req.socket.destroy();
      if (fail.pay === "bad-key" || req.headers.authorization !== "Bearer test-private") return reply(401, {});
      if (!order || !req.headers["x-forwarded-for"]) return reply(400, {});
      if (body.source === "clv_declined" || usedTokens.has(body.source)) {
        if (body.metadata?.delete_order_on_failure) orders.delete(order.id);
        return reply(402, { error: { code: "card_declined" } });
      }
      usedTokens.add(body.source);
      order.payments.push(body.amount);
      if (fail.pay === "drop-after-charge") return void req.socket.destroy();
      return reply(200, { id: order.id, status: "paid" });
    }

    if (req.headers.authorization !== "Bearer test-token") return reply(401, {});
    const path = pathname.replace(/^\/v3\/merchants\/[^/]+\//, "");
    const page = (elements: unknown[]) =>
      reply(200, { elements: searchParams.get("offset") === "0" ? elements : [] });
    if (path === "categories") return page(categories);
    if (path === "items") return page(items);
    if (path === "modifier_groups") return page(modifierGroups);

    if (path === "atomic_order/checkouts") return reply(200, { total: cartTotal(await readJson(req)) });
    if (path === "atomic_order/orders") {
      const total = cartTotal(await readJson(req));
      const id = `FAKE${String(++lastOrder).padStart(9, "0")}`;
      orders.set(id, { id, total, payments: [] });
      return reply(200, { id });
    }
    if (path === "print_event") {
      if (fail.print) return reply(500, {});
      const id = (await readJson(req)).orderRef.id;
      printed.push(id);
      return reply(200, { id: "print", state: "CREATED" });
    }

    const order = orders.get(path.match(/^orders\/(\w+)$/)?.[1] ?? "");
    if (!order) return reply(404, {});
    if (req.method === "DELETE") {
      orders.delete(order.id);
      return reply(200, {});
    }
    if (req.method === "POST") {
      if (fail.label) return reply(500, {});
      Object.assign(order, await readJson(req));
    }
    const elements = order.payments.map((amount) => ({ amount, result: "SUCCESS" }));
    return reply(200, { ...order, payments: { elements } });
  });

  return { server, orders, printed, fail };
}

function cartTotal({ orderCart }: { orderCart: { lineItems: Line[] } }): number {
  const options = modifierGroups.flatMap((group) => group.modifiers.elements);
  const subtotal = orderCart.lineItems.reduce((sum, line) => {
    const chosen = (line.modifications ?? []).map(({ modifier }) => options.find((o) => o.id === modifier.id)!);
    const item = items.find(({ id }) => id === line.item.id)!;
    return sum + item.price + chosen.reduce((extra, option) => extra + option.price, 0);
  }, 0);
  return Math.round(subtotal * (1 + TAX));
}

async function readJson(req: IncomingMessage) {
  let text = "";
  for await (const chunk of req) text += chunk;
  return JSON.parse(text);
}

/** The few parts of Clover's card form script that the checkout page uses. */
const BROWSER_SDK = `
window.Clover = class {
  elements() {
    const fields = (this.fields = {});
    return {
      create(name) {
        const input = document.createElement("input");
        input.setAttribute("aria-label", name);
        input.style.cssText = "width:100%;height:100%;border:0;font:inherit;background:none";
        fields[name] = input;
        return { mount: (selector) => document.querySelector(selector).append(input) };
      },
    };
  }
  async createToken() {
    const number = this.fields.CARD_NUMBER.value.replace(/\\s/g, "");
    if (number.length < 15) return { errors: { CARD_NUMBER: "Card number is invalid." } };
    return { token: number === "4264281511117771" ? "clv_declined" : "clv_" + crypto.randomUUID() };
  }
};`;

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.env.PORT ?? 4010);
  createFakeClover().server.listen(port, () => {
    console.log(`Fake Clover is running. Put this in .env.local:

ORDERING_ENABLED=true
CLOVER_API_BASE_URL=http://localhost:${port}
CLOVER_MERCHANT_ID=test
CLOVER_API_TOKEN=test-token
CLOVER_ECOMMERCE_PUBLIC_KEY=test-public
CLOVER_ECOMMERCE_PRIVATE_KEY=test-private
CLOVER_PICKUP_ORDER_TYPE_ID=pickup

Card 4242 4242 4242 4242 works, and 4264 2815 1111 7771 is declined.
`);
  });
}
