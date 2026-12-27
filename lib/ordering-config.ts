import { cloverConfigFromEnv, type CloverConfig } from "./clover.ts";

export type OrderingConfig = {
  clover: CloverConfig;
  /** Takes card payments. Its keys are separate from the menu and order token. */
  ecommerceUrl: string;
  privateKey: string;
  /** Safe to send to the browser: it can only turn a card into a one-time token. */
  publicKey: string;
  sdkUrl: string;
  orderTypeId: string;
  /** False when real cards are charged. */
  isTest: boolean;
};

const LIVE = "https://api.clover.com";
const SANDBOX = "https://apisandbox.dev.clover.com";

/**
 * Ordering is off unless ORDERING_ENABLED is "true", so removing that one
 * setting stops online orders. Once it's on, a missing key is an error.
 */
export function orderingConfigFromEnv(env: Record<string, string | undefined>): OrderingConfig | null {
  if (env.ORDERING_ENABLED !== "true") return null;

  const clover = cloverConfigFromEnv(env);
  const { CLOVER_ECOMMERCE_PRIVATE_KEY, CLOVER_ECOMMERCE_PUBLIC_KEY, CLOVER_PICKUP_ORDER_TYPE_ID } = env;
  if (!clover || !CLOVER_ECOMMERCE_PRIVATE_KEY || !CLOVER_ECOMMERCE_PUBLIC_KEY || !CLOVER_PICKUP_ORDER_TYPE_ID) {
    throw new Error("ORDERING_ENABLED is on, but some Clover settings are missing. See .env.example.");
  }
  return {
    clover,
    privateKey: CLOVER_ECOMMERCE_PRIVATE_KEY,
    publicKey: CLOVER_ECOMMERCE_PUBLIC_KEY,
    orderTypeId: CLOVER_PICKUP_ORDER_TYPE_ID,
    ...paymentHosts(clover.baseUrl),
  };
}

/** Picks the payment addresses from the API address, so test and live can't be mixed. */
function paymentHosts(baseUrl: string) {
  const { origin, hostname } = new URL(baseUrl);
  if (origin === LIVE) {
    return {
      ecommerceUrl: "https://scl.clover.com",
      sdkUrl: "https://checkout.clover.com/sdk.js",
      isTest: false,
    };
  }
  if (origin === SANDBOX) {
    return {
      ecommerceUrl: "https://scl-sandbox.dev.clover.com",
      sdkUrl: "https://checkout.sandbox.dev.clover.com/sdk.js",
      isTest: true,
    };
  }
  if (hostname === "localhost") {
    // scripts/fake-clover.ts plays every Clover service.
    return { ecommerceUrl: origin, sdkUrl: `${origin}/sdk.js`, isTest: true };
  }
  throw new Error(`Online ordering doesn't know the Clover address ${origin}.`);
}
