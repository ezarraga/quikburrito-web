import { cartSubtotal, cartUnits, chosenOptions, findItem, lineKey, MAX_UNITS, unitPrice, type CartLine } from "@/lib/cart";
import type { MenuCategory } from "@/lib/menu-types";
import { dollars } from "@/lib/money";
import type { Quote } from "@/lib/ordering";
import { Quantity } from "./quantity";

type Props = {
  menu: MenuCategory[];
  lines: CartLine[];
  /** Set during checkout, when the order can no longer be changed here. */
  quote: Quote | null;
  message: string | null;
  loading: boolean;
  closed: boolean;
  onRemove: (line: CartLine) => void;
  onQuantity: (line: CartLine, quantity: number) => void;
  onCheckOut: () => void;
};

export function CartSummary(props: Props) {
  const { menu, lines, quote, message, loading, closed, onRemove, onQuantity, onCheckOut } = props;
  const room = MAX_UNITS - cartUnits(lines);

  return (
    <aside id="your-order" className="cart" aria-labelledby="cart-title">
      <h2 id="cart-title">Your order</h2>
      {lines.length === 0 && <p>Nothing here yet. Add something from the menu.</p>}
      <ul>
        {lines.map((line) => {
          const item = findItem(menu, line.itemId)!;
          const options = chosenOptions(item, line.optionIds);
          return (
            <li key={lineKey(line)}>
              <span>
                {quote && `${line.quantity} × `}
                {item.name}
              </span>
              <span>{dollars(unitPrice(item, line.optionIds) * line.quantity)}</span>
              {options.length > 0 && <small>{options.map((option) => option.name).join(", ")}</small>}
              {!quote && (
                <div className="cart-controls">
                  <Quantity
                    label={item.name}
                    value={line.quantity}
                    max={line.quantity + room}
                    onChange={(quantity) => onQuantity(line, quantity)}
                  />
                  <button type="button" aria-label={`Remove ${item.name}`} onClick={() => onRemove(line)}>
                    Remove
                  </button>
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {lines.length > 0 && (
        <dl>
          <dt>Subtotal</dt>
          <dd>{dollars(quote?.subtotal ?? cartSubtotal(menu, lines))}</dd>
          {quote && (
            <>
              <dt>Tax and fees</dt>
              <dd>{dollars(quote.taxAndFees)}</dd>
              <dt className="total">Total</dt>
              <dd className="total">{dollars(quote.total)}</dd>
            </>
          )}
        </dl>
      )}
      <p role="alert" className="problem">
        {message}
      </p>
      {!quote && lines.length > 0 && (
        <button type="button" className="button light" disabled={loading || closed} onClick={onCheckOut}>
          {closed ? "Closed right now" : loading ? "Getting your total…" : "Check out"}
        </button>
      )}
    </aside>
  );
}
