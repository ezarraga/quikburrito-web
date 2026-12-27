"use client";

import { useEffect, useRef, useState } from "react";
import { PhoneLink } from "@/components/phone-link";
import type { CartLine } from "@/lib/cart";
import { dollars } from "@/lib/money";
import type { OrderResult, Quote } from "@/lib/ordering";
import type { Outcome } from "./confirmation";
import { useCardFields } from "./use-card-fields";

export type CardSetup = { sdkUrl: string; publicKey: string; merchantId: string };

type Props = {
  lines: CartLine[];
  quote: Quote;
  card: CardSetup;
  phone: string | null;
  onQuoteChange: (quote: Quote) => void;
  onBack: () => void;
  onDone: (outcome: Outcome) => void;
};

export function CheckoutForm({ lines, quote, card, phone, onQuoteChange, onBack, onDone }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  const cardFields = useCardFields(card);
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const customer = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setSending(true);
    setProblem(null);

    const checked = await cardFields.createToken();
    if ("problem" in checked) {
      setProblem(checked.problem);
      setSending(false);
      return;
    }
    const result = await sendOrder({
      lines,
      customer,
      cardToken: checked.token,
      expectedTotal: quote.total,
      attemptId: crypto.randomUUID(),
    });
    if (result.status === "problem") {
      if (result.quote) onQuoteChange(result.quote);
      setProblem(result.message);
      setSending(false);
    } else {
      onDone({ ...result, name: customer.name });
    }
  }

  return (
    <form className="checkout" onSubmit={submit}>
      <h2 ref={heading} tabIndex={-1}>
        Your details
      </h2>
      <label>
        Name for the order
        <input name="name" autoComplete="name" required maxLength={60} />
      </label>
      <label>
        Phone
        <input name="phone" type="tel" autoComplete="tel" required maxLength={20} />
      </label>
      <label>
        Email
        <input name="email" type="email" autoComplete="email" required maxLength={120} />
      </label>
      <label>
        Note for the kitchen (optional)
        <textarea name="note" rows={2} maxLength={200} />
      </label>

      <h2>Card</h2>
      <div className="card-fields">
        <CardField id="card-number" label="Card number" />
        <CardField id="card-date" label="Expires" />
        <CardField id="card-cvv" label="Security code" />
        <CardField id="card-postal" label="ZIP code" />
      </div>
      {cardFields.failed && (
        <p className="problem">
          The card form didn&apos;t load. Reload the page{phone && <>, or call <PhoneLink phone={phone} /></>}.
        </p>
      )}
      <p>Clover handles your card. We never see or store the number.</p>

      <p role="alert" className="problem">
        {problem}
      </p>
      <div className="actions">
        <button className="button" disabled={sending || !cardFields.ready}>
          {sending ? "Placing your order…" : `Pay ${dollars(quote.total)}`}
        </button>
        <button type="button" className="button quiet" disabled={sending} onClick={onBack}>
          Change order
        </button>
      </div>
    </form>
  );
}

/** Clover puts its own secure input inside the empty box. */
function CardField({ id, label }: { id: string; label: string }) {
  return (
    <div>
      <span>{label}</span>
      <div id={id} className="card-field" />
    </div>
  );
}

async function sendOrder(order: unknown): Promise<OrderResult> {
  try {
    const response = await fetch("/api/order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    const result: OrderResult = await response.json();
    if (["placed", "problem", "unconfirmed"].includes(result.status)) return result;
  } catch {
    // Falls through.
  }
  // The answer got lost, so the order may have gone through.
  return { status: "unconfirmed", orderId: "" };
}
