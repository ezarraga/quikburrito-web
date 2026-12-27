import type { CartLine } from "./cart.ts";
import type { OrderingConfig } from "./ordering-config.ts";

/** Clover answered, and said no. `code` is Clover's reason, such as "card_declined". */
export class CloverError extends Error {
  status: number;
  code: string | null;
  constructor(action: string, status: number, code: string | null) {
    super(`Clover ${action} failed: ${status}${code ? ` ${code}` : ""}`);
    this.status = status;
    this.code = code;
  }
}

/** The total Clover would charge for a cart, tax included. Doesn't create an order. */
export async function quoteTotal(config: OrderingConfig, lines: CartLine[]): Promise<number> {
  const quote = await platform<{ total?: number }>(config, "quote", "POST", "atomic_order/checkouts", {
    orderCart: orderCart(config, lines),
  });
  return requireTotal(quote.total);
}

export async function createOrder(config: OrderingConfig, lines: CartLine[]): Promise<string> {
  const order = await platform<{ id?: string }>(config, "order", "POST", "atomic_order/orders", {
    orderCart: orderCart(config, lines),
  });
  if (!order.id) throw new Error("Clover created an order without an id.");
  return order.id;
}

/** Puts the customer's name and note on the order, and returns the total Clover has for it. */
export async function labelOrder(
  config: OrderingConfig,
  orderId: string,
  label: { title: string; note: string },
): Promise<number> {
  await platform(config, "order label", "POST", orderPath(orderId), label);
  const order = await platform<{ total?: number }>(config, "order lookup", "GET", orderPath(orderId));
  return requireTotal(order.total);
}

export async function deleteOrder(config: OrderingConfig, orderId: string): Promise<void> {
  await platform(config, "order removal", "DELETE", orderPath(orderId));
}

export async function isPaid(config: OrderingConfig, orderId: string, total: number): Promise<boolean> {
  const order = await platform<{ payments?: { elements?: { amount?: number; result?: string }[] } }>(
    config,
    "payment lookup",
    "GET",
    `${orderPath(orderId)}?expand=payments`,
  );
  const paid = (order.payments?.elements ?? [])
    .filter((payment) => payment.result === "SUCCESS")
    .reduce((sum, payment) => sum + (payment.amount ?? 0), 0);
  return paid >= total;
}

export async function payOrder(
  config: OrderingConfig,
  orderId: string,
  payment: { cardToken: string; amount: number; email: string; ip: string; attemptId: string },
): Promise<{ paid: boolean }> {
  const result = await send<{ status?: string }>(
    "payment",
    new URL(`/v1/orders/${encodeURIComponent(orderId)}/pay`, config.ecommerceUrl),
    "POST",
    {
      Authorization: `Bearer ${config.privateKey}`,
      "x-forwarded-for": payment.ip,
      "idempotency-key": payment.attemptId,
    },
    {
      source: payment.cardToken,
      amount: payment.amount,
      currency: "usd",
      ecomind: "ecom",
      email: payment.email,
      metadata: { delete_order_on_failure: true },
    },
    45_000,
  );
  return { paid: result.status === "paid" };
}

/** Prints the ticket on the restaurant's default firing device. */
export async function printOrder(config: OrderingConfig, orderId: string): Promise<void> {
  await platform(config, "print", "POST", "print_event", { orderRef: { id: orderId } });
}

function orderCart(config: OrderingConfig, lines: CartLine[]) {
  return {
    orderType: { id: config.orderTypeId },
    // Clover prices each line from its own inventory, so no price is sent.
    lineItems: lines.flatMap((line) =>
      Array.from({ length: line.quantity }, () => ({
        item: { id: line.itemId },
        modifications: line.optionIds.map((id) => ({ modifier: { id } })),
      })),
    ),
  };
}

function orderPath(orderId: string) {
  return `orders/${encodeURIComponent(orderId)}`;
}

function requireTotal(total: number | undefined): number {
  if (!Number.isInteger(total)) throw new Error("Clover's answer had no order total.");
  return total!;
}

function platform<T>(config: OrderingConfig, action: string, method: string, path: string, body?: unknown) {
  const { baseUrl, merchantId, token } = config.clover;
  const url = new URL(`/v3/merchants/${encodeURIComponent(merchantId)}/${path}`, baseUrl);
  return send<T>(action, url, method, { Authorization: `Bearer ${token}` }, body, 15_000);
}

async function send<T>(
  action: string,
  url: URL,
  method: string,
  headers: Record<string, string>,
  body: unknown,
  timeout: number,
): Promise<T> {
  const response = await fetch(url, {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      "User-Agent": "website-ordering/1.0",
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(timeout),
  });
  const text = await response.text();
  if (!response.ok) throw new CloverError(action, response.status, errorCode(text));
  return (text ? JSON.parse(text) : {}) as T;
}

function errorCode(text: string): string | null {
  try {
    const code = JSON.parse(text)?.error?.code;
    return typeof code === "string" ? code : null;
  } catch {
    return null;
  }
}
