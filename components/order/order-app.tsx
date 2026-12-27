"use client";

import { useState } from "react";
import type { Location } from "@/content/site";
import {
  addLine,
  canOrder,
  cartSubtotal,
  cartUnits,
  choiceProblem,
  findItem,
  lineKey,
  MAX_UNITS,
  type CartLine,
} from "@/lib/cart";
import type { MenuCategory, MenuItem } from "@/lib/menu-types";
import { dollars } from "@/lib/money";
import type { Quote } from "@/lib/ordering";
import { CartSummary } from "./cart-summary";
import { CheckoutForm, type CardSetup } from "./checkout-form";
import { Confirmation, type Outcome } from "./confirmation";
import { ItemDialog } from "./item-dialog";
import { useStored } from "./use-stored";

const NO_LINES: CartLine[] = [];

type Props = {
  menu: MenuCategory[];
  card: CardSetup;
  location: Location;
  /** A sentence to show when orders can't be placed right now, or null when they can. */
  closedMessage: string | null;
  isTest: boolean;
};

export function OrderApp({ menu, card, location, closedMessage, isTest }: Props) {
  const [stored, setLines] = useStored("order-lines", NO_LINES);
  const [outcome, setOutcome] = useStored<Outcome | null>("order-outcome", null);
  const [picking, setPicking] = useState<MenuItem | null>(null);
  const [quote, setQuote] = useState<Quote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Leaves out anything that sold out or changed since it was added.
  const lines = stored.filter((line) => {
    const item = findItem(menu, line.itemId);
    return item && choiceProblem(item, line.optionIds) === null;
  });
  const units = cartUnits(lines);

  async function checkOut() {
    setLoadingQuote(true);
    setMessage(null);
    try {
      const response = await fetch("/api/order/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines }),
      });
      const answer = await response.json();
      if (response.ok) setQuote(answer);
      else setMessage(answer.message);
    } catch {
      setMessage("We couldn't get your total. Check your connection and try again.");
    } finally {
      setLoadingQuote(false);
    }
  }

  function add(line: CartLine) {
    setLines(addLine(lines, line));
    setPicking(null);
    setMessage(null);
  }

  function finish(result: Outcome) {
    setOutcome(result);
    setLines([]);
    setQuote(null);
  }

  if (outcome) {
    return <Confirmation outcome={outcome} location={location} onNewOrder={() => setOutcome(null)} />;
  }

  return (
    <>
      <section className="page-title band">
        <h1>{quote ? "Checkout" : "Order pickup"}</h1>
        <p>{location.address}</p>
      </section>
      {isTest && <p className="order-notice">Test mode: no real orders or charges.</p>}
      {closedMessage && <p className="order-notice">{closedMessage}</p>}

      <div className="order-layout band" data-step={quote ? "checkout" : "menu"}>
        {quote ? (
          <CheckoutForm
            lines={lines}
            quote={quote}
            card={card}
            phone={location.phone}
            onQuoteChange={setQuote}
            onBack={() => setQuote(null)}
            onDone={finish}
          />
        ) : (
          <div>
            {menu.map((category) => (
              <section key={category.id} className="order-section">
                <h2>{category.name}</h2>
                <ul className="menu-items">
                  {category.items.map((item) => (
                    <li key={item.id} data-sold-out={item.soldOut}>
                      <h3>{item.name}</h3>
                      {item.price !== null && <strong>{dollars(item.price)}</strong>}
                      {item.description && <p>{item.description}</p>}
                      {canOrder(item) ? (
                        <button
                          type="button"
                          className="button quiet"
                          aria-label={`Add ${item.name}`}
                          onClick={() => setPicking(item)}
                        >
                          Add
                        </button>
                      ) : (
                        <span className="unavailable">{item.soldOut ? "Sold out" : "In store only"}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}

        <CartSummary
          menu={menu}
          lines={lines}
          quote={quote}
          message={message}
          loading={loadingQuote}
          closed={closedMessage !== null}
          onRemove={(line) => setLines(lines.filter((other) => lineKey(other) !== lineKey(line)))}
          onQuantity={(line, quantity) =>
            setLines(lines.map((other) => (lineKey(other) === lineKey(line) ? { ...other, quantity } : other)))
          }
          onCheckOut={checkOut}
        />
      </div>

      {!quote && units > 0 && (
        <a className="button order-bar" href="#your-order">
          View order ({units}) <span>{dollars(cartSubtotal(menu, lines))}</span>
        </a>
      )}
      <p className="visually-hidden" role="status">
        {units === 0 ? "" : `${units} ${units === 1 ? "item" : "items"} in your order`}
      </p>
      {picking && (
        <ItemDialog
          key={picking.id}
          item={picking}
          room={MAX_UNITS - units}
          onAdd={add}
          onClose={() => setPicking(null)}
        />
      )}
    </>
  );
}
