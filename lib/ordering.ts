import { cartProblem, cartSubtotal, MAX_UNITS, type CartLine } from "./cart.ts";
import { fetchCloverMenu } from "./clover.ts";
import * as clover from "./clover-orders.ts";
import type { OrderingConfig } from "./ordering-config.ts";

export type Quote = { subtotal: number; taxAndFees: number; total: number };

export type Customer = { name: string; phone: string; email: string; note: string };

export type OrderRequest = {
  lines: CartLine[];
  customer: Customer;
  cardToken: string;
  /** The total the customer saw when they pressed the button. */
  expectedTotal: number;
  attemptId: string;
};

export type OrderResult =
  | { status: "placed"; orderId: string; total: number; ticketSent: boolean }
  /** Nothing was charged. The customer can fix it and try again. */
  | { status: "problem"; message: string; quote?: Quote }
  /** The card may have been charged, so the customer must not simply try again. */
  | { status: "unconfirmed"; orderId: string };

const MAX_LENGTH = { name: 60, email: 120, note: 200 };

/** Checks the shape of what the browser sent. Returns a message when it's unusable. */
export function parseLines(value: unknown): CartLine[] | null {
  if (!Array.isArray(value) || value.length > MAX_UNITS) return null;
  const lines: CartLine[] = [];
  for (const line of value) {
    const { itemId, optionIds, quantity } = (line ?? {}) as Record<string, unknown>;
    if (typeof itemId !== "string" || !Array.isArray(optionIds) || optionIds.length > 50) return null;
    if (!optionIds.every((id) => typeof id === "string")) return null;
    if (new Set(optionIds).size !== optionIds.length) return null;
    if (!Number.isInteger(quantity) || (quantity as number) < 1 || (quantity as number) > MAX_UNITS) return null;
    lines.push({ itemId, optionIds, quantity: quantity as number });
  }
  return lines;
}

export function parseOrder(value: unknown): OrderRequest | { message: string } {
  const body = (value ?? {}) as Record<string, unknown>;
  const lines = parseLines(body.lines);
  const { cardToken, attemptId, expectedTotal } = body;
  if (
    !lines ||
    typeof cardToken !== "string" ||
    !cardToken.startsWith("clv_") ||
    typeof attemptId !== "string" ||
    !/^[0-9a-f-]{36}$/i.test(attemptId) ||
    !Number.isInteger(expectedTotal)
  ) {
    return { message: "Something went wrong with that order. Please reload the page and try again." };
  }

  const given = (body.customer ?? {}) as Record<string, unknown>;
  const text = (key: string) => (typeof given[key] === "string" ? (given[key] as string).trim() : "");
  const customer = { name: text("name"), phone: text("phone"), email: text("email"), note: text("note") };
  const digits = customer.phone.replace(/\D/g, "").replace(/^1(?=\d{10}$)/, "");
  if (!customer.name || customer.name.length > MAX_LENGTH.name) return { message: "Enter your name." };
  if (digits.length !== 10) return { message: "Enter a 10-digit phone number." };
  if (!/^\S+@\S+\.\S+$/.test(customer.email) || customer.email.length > MAX_LENGTH.email) {
    return { message: "Enter a valid email address." };
  }
  if (customer.note.length > MAX_LENGTH.note) {
    return { message: `Keep the note under ${MAX_LENGTH.note} characters.` };
  }
  return { lines, customer, cardToken, attemptId, expectedTotal: expectedTotal as number };
}

export async function getQuote(
  config: OrderingConfig,
  lines: CartLine[],
): Promise<Quote | { message: string }> {
  const menu = await fetchCloverMenu(config.clover);
  const problem = cartProblem(menu, lines);
  if (problem) return { message: problem };
  return toQuote(cartSubtotal(menu, lines), await clover.quoteTotal(config, lines));
}

/**
 * Creates the order in Clover, charges the card and prints the ticket.
 * Until the charge, any failure removes the order again.
 */
export async function placeOrder(
  config: OrderingConfig,
  request: OrderRequest,
  ip: string,
): Promise<OrderResult> {
  const { lines, customer, expectedTotal } = request;
  const menu = await fetchCloverMenu(config.clover, { fresh: true });
  const problem = cartProblem(menu, lines);
  if (problem) return { status: "problem", message: problem };

  const orderId = await clover.createOrder(config, lines);
  let total: number;
  try {
    total = await clover.labelOrder(config, orderId, {
      title: `Web: ${customer.name}`,
      note: [`PICKUP for ${customer.name}, ${customer.phone}`, customer.note].filter(Boolean).join("\n"),
    });
  } catch (error) {
    await removeOrder(config, orderId);
    throw error;
  }
  if (total !== expectedTotal) {
    await removeOrder(config, orderId);
    return {
      status: "problem",
      message: "The total has changed. Please check it and place the order again.",
      quote: toQuote(cartSubtotal(menu, lines), total),
    };
  }

  const outcome = await charge(config, orderId, total, request, ip);
  if (outcome === "declined" || outcome === "unavailable") {
    await removeOrder(config, orderId);
    return {
      status: "problem",
      message:
        outcome === "declined"
          ? "The card was declined and wasn't charged. Check the details or try another card."
          : "We can't take cards online right now, and you weren't charged. Please call us to order.",
    };
  }
  if (outcome === "unknown") return { status: "unconfirmed", orderId };

  return { status: "placed", orderId, total, ticketSent: await sendTicket(config, orderId) };
}

async function charge(
  config: OrderingConfig,
  orderId: string,
  total: number,
  { cardToken, customer, attemptId }: OrderRequest,
  ip: string,
): Promise<"paid" | "declined" | "unavailable" | "unknown"> {
  try {
    const payment = { cardToken, amount: total, email: customer.email, ip, attemptId };
    if ((await clover.payOrder(config, orderId, payment)).paid) return "paid";
  } catch (error) {
    console.error(`Order ${orderId}: ${describe(error)}`);
    // Clear refusals. Anything else, such as a timeout, leaves open whether the card was charged.
    if (error instanceof clover.CloverError) {
      if ([400, 402, 422].includes(error.status)) return "declined";
      if ([401, 403, 404].includes(error.status)) return "unavailable";
    }
  }
  try {
    return (await clover.isPaid(config, orderId, total)) ? "paid" : "unknown";
  } catch (error) {
    console.error(`Order ${orderId}: ${describe(error)}`);
    return "unknown";
  }
}

async function sendTicket(config: OrderingConfig, orderId: string): Promise<boolean> {
  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      await clover.printOrder(config, orderId);
      return true;
    } catch (error) {
      console.error(`Order ${orderId}: ${describe(error)}`);
      // After a timeout the ticket may have printed, and a second one could mean a second meal.
      if (!(error instanceof clover.CloverError)) return false;
    }
  }
  return false;
}

/** Best effort: an unpaid order left behind is untidy, but nobody was charged and nothing printed. */
async function removeOrder(config: OrderingConfig, orderId: string): Promise<void> {
  try {
    await clover.deleteOrder(config, orderId);
  } catch (error) {
    // Clover may already have removed it, because we ask it to when a payment fails.
    if (!(error instanceof clover.CloverError && error.status === 404)) {
      console.error(`Order ${orderId}: ${describe(error)}`);
    }
  }
}

function toQuote(subtotal: number, total: number): Quote {
  if (total < subtotal) throw new Error("Clover's total is lower than the menu prices.");
  return { subtotal, taxAndFees: total - subtotal, total };
}

/** Error text without customer details, which must never reach the logs. */
export function describe(error: unknown): string {
  return error instanceof Error ? `${error.name}: ${error.message}` : "unknown error";
}
