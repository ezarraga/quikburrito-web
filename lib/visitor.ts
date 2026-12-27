import { getCloudflareContext } from "@opennextjs/cloudflare";

type RateLimit = { limit(options: { key: string }): Promise<{ success: boolean }> };

/** The customer's address, which Clover requires with every card payment. */
export function visitorIp(request: Request): string {
  // Cloudflare sets the first header itself. The second is only for running locally.
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    "127.0.0.1"
  );
}

/** True when this visitor has sent too many requests in the last minute. */
export async function isRateLimited(
  request: Request,
  binding: "ORDER_LIMIT" | "QUOTE_LIMIT",
): Promise<boolean> {
  let limiter: RateLimit | undefined;
  try {
    limiter = (getCloudflareContext().env as unknown as Record<string, RateLimit | undefined>)[binding];
  } catch {
    return false; // Not running on Cloudflare.
  }
  return limiter ? !(await limiter.limit({ key: visitorIp(request) })).success : false;
}
