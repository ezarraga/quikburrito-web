"use client";

import { useEffect, useRef } from "react";
import { PhoneLink } from "@/components/phone-link";
import type { Location } from "@/content/site";
import { dollars } from "@/lib/money";
import type { OrderResult } from "@/lib/ordering";

export type Outcome = Exclude<OrderResult, { status: "problem" }> & { name: string };

type Props = { outcome: Outcome; location: Location; onNewOrder: () => void };

export function Confirmation({ outcome, location, onNewOrder }: Props) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    window.scrollTo({ top: 0 });
    heading.current?.focus({ preventScroll: true });
  }, []);

  const phone = location.phone && <PhoneLink phone={location.phone} />;
  const placed = outcome.status === "placed";

  return (
    <section className="band yellow full-message">
      <h1 ref={heading} tabIndex={-1}>
        {!placed ? "Please call us" : outcome.ticketSent ? "Order's in" : "Paid. Now call us"}
      </h1>
      {placed ? (
        <>
          <p>
            Thanks, {outcome.name}. You paid {dollars(outcome.total)}.
          </p>
          <p>
            {outcome.ticketSent ? (
              <>Pick it up at {location.address}. Questions? Call {phone}.</>
            ) : (
              <>Your payment went through, but the kitchen ticket may not have printed. Call {phone} so we can start on it.</>
            )}
          </p>
        </>
      ) : (
        <p>
          We couldn&apos;t confirm your order, {outcome.name}. Your card may have been charged, so please
          don&apos;t order again yet. Call {phone} and we&apos;ll check.
        </p>
      )}
      {outcome.orderId && <p>Order number: {outcome.orderId}</p>}
      <button type="button" className="button quiet" onClick={onNewOrder}>
        Start a new order
      </button>
    </section>
  );
}
