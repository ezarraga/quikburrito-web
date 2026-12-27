import { describe, getQuote, parseLines } from "@/lib/ordering";
import { orderingConfigFromEnv } from "@/lib/ordering-config";
import { isRateLimited } from "@/lib/visitor";

export async function POST(request: Request) {
  if (await isRateLimited(request, "QUOTE_LIMIT")) {
    return Response.json({ message: "Too many tries. Please wait a minute." }, { status: 429 });
  }
  const body = await request.json().catch(() => null);
  const lines = parseLines(body?.lines);
  if (!lines) return Response.json({ message: "Please reload the page and try again." }, { status: 400 });

  try {
    const config = orderingConfigFromEnv(process.env);
    if (!config) return Response.json({ message: "Online ordering is off right now." }, { status: 503 });
    const quote = await getQuote(config, lines);
    return Response.json(quote, { status: "message" in quote ? 409 : 200 });
  } catch (error) {
    console.error(`Quote: ${describe(error)}`);
    return Response.json({ message: "We couldn't get your total. Please try again." }, { status: 502 });
  }
}
