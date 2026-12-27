import { orderHours } from "@/content/site";
import { isOpen } from "@/lib/order-hours";
import { describe, parseOrder, placeOrder, type OrderResult } from "@/lib/ordering";
import { orderingConfigFromEnv } from "@/lib/ordering-config";
import { isRateLimited, visitorIp } from "@/lib/visitor";

export async function POST(request: Request) {
  if (await isRateLimited(request, "ORDER_LIMIT")) {
    return problem("Too many tries. Please wait a minute, then try again.", 429);
  }
  const order = parseOrder(await request.json().catch(() => null));
  if ("message" in order) return problem(order.message, 400);

  try {
    const config = orderingConfigFromEnv(process.env);
    if (!config) return problem("Online ordering is off right now. You weren't charged.", 503);
    // Test orders are allowed at any hour.
    if (!config.isTest && !isOpen(orderHours, new Date())) {
      return problem("We've just closed, so the order wasn't placed. You weren't charged.", 409);
    }
    return Response.json(await placeOrder(config, order, visitorIp(request)));
  } catch (error) {
    // placeOrder only throws before the card is charged.
    console.error(`Order: ${describe(error)}`);
    return problem("We couldn't send your order, and you weren't charged. Please try again.", 502);
  }
}

function problem(message: string, status: number) {
  return Response.json({ status: "problem", message } satisfies OrderResult, { status });
}
