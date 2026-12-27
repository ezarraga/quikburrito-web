"use client";

import { useEffect, useRef, useState } from "react";
import type { CardSetup } from "./checkout-form";

type CloverSdk = {
  elements(): { create(name: string, styles?: object): { mount(selector: string): void } };
  createToken(): Promise<{ token?: string; errors?: Record<string, unknown> } | null>;
};

declare global {
  interface Window {
    Clover?: new (publicKey: string, options: { merchantId: string }) => CloverSdk;
  }
}

const FIELDS = {
  CARD_NUMBER: "card-number",
  CARD_DATE: "card-date",
  CARD_CVV: "card-cvv",
  CARD_POSTAL_CODE: "card-postal",
};

const STYLES = { input: { fontSize: "18px", fontFamily: "sans-serif" } };

/** Loads Clover's card form into the boxes named in FIELDS. */
export function useCardFields({ sdkUrl, publicKey, merchantId }: CardSetup) {
  const sdk = useRef<CloverSdk | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "failed">("loading");

  useEffect(() => {
    let current = true;
    loadScript(sdkUrl)
      .then(() => {
        if (!current) return;
        const clover = new window.Clover!(publicKey, { merchantId });
        const elements = clover.elements();
        for (const [name, id] of Object.entries(FIELDS)) elements.create(name, STYLES).mount(`#${id}`);
        sdk.current = clover;
        setState("ready");
      })
      .catch(() => current && setState("failed"));
    return () => {
      current = false;
      for (const id of Object.values(FIELDS)) document.getElementById(id)?.replaceChildren();
    };
  }, [sdkUrl, publicKey, merchantId]);

  async function createToken(): Promise<{ token: string } | { problem: string }> {
    try {
      const result = await sdk.current!.createToken();
      if (result?.token) return { token: result.token };
      const [first] = Object.values(result?.errors ?? {});
      return { problem: typeof first === "string" ? first : "Check the card details and try again." };
    } catch {
      return { problem: "We couldn't check the card. You weren't charged. Please try again." };
    }
  }

  return { ready: state === "ready", failed: state === "failed", createToken };
}

function loadScript(src: string): Promise<void> {
  if (window.Clover) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = src;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Card form script failed to load"));
    };
    document.head.append(script);
  });
}
