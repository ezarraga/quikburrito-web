import type { MenuCategory, MenuItem } from "./menu-types.ts";

/** One line of an order. Only ids and counts: names and prices always come from the menu. */
export type CartLine = { itemId: string; optionIds: string[]; quantity: number };

/** Clover gets one line per unit, so this keeps orders to a size a kitchen can expect. */
export const MAX_UNITS = 30;

export function findItem(menu: MenuCategory[], itemId: string): MenuItem | undefined {
  return menu.flatMap((category) => category.items).find((item) => item.id === itemId);
}

export function canOrder(item: MenuItem): boolean {
  return !item.soldOut && item.price !== null;
}

export function chosenOptions(item: MenuItem, optionIds: string[]) {
  return item.optionGroups.flatMap((group) => group.options).filter(({ id }) => optionIds.includes(id));
}

export function unitPrice(item: MenuItem, optionIds: string[]): number {
  return chosenOptions(item, optionIds).reduce((sum, option) => sum + option.price, item.price ?? 0);
}

export function cartUnits(lines: CartLine[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}

export function cartSubtotal(menu: MenuCategory[], lines: CartLine[]): number {
  return lines.reduce((sum, line) => {
    const item = findItem(menu, line.itemId);
    return item ? sum + unitPrice(item, line.optionIds) * line.quantity : sum;
  }, 0);
}

/** Why these choices can't be ordered, in words for the customer, or null when they're fine. */
export function choiceProblem(item: MenuItem, optionIds: string[]): string | null {
  if (!canOrder(item)) return `${item.name} is sold out.`;

  const known = item.optionGroups.flatMap((group) => group.options);
  for (const id of optionIds) {
    const option = known.find((candidate) => candidate.id === id);
    if (!option) return `The choices for ${item.name} have changed. Please add it again.`;
    if (option.soldOut) return `${option.name} is sold out.`;
  }
  for (const group of item.optionGroups) {
    const count = group.options.filter(({ id }) => optionIds.includes(id)).length;
    if (count < group.min) return `Choose ${group.min === 1 ? "one" : group.min} under ${group.name}.`;
    if (count > group.max) return `Choose up to ${group.max} under ${group.name}.`;
  }
  return null;
}

/** The first problem with a whole cart, or null. */
export function cartProblem(menu: MenuCategory[], lines: CartLine[]): string | null {
  if (lines.length === 0) return "Your order is empty.";
  if (cartUnits(lines) > MAX_UNITS) return `Online orders can have up to ${MAX_UNITS} items.`;
  for (const line of lines) {
    const item = findItem(menu, line.itemId);
    if (!item) return "An item in your order is no longer on the menu. Please remove it.";
    const problem = choiceProblem(item, line.optionIds);
    if (problem) return problem;
  }
  return null;
}

/** Adds a line, folding it into an identical one. */
export function addLine(lines: CartLine[], added: CartLine): CartLine[] {
  const key = lineKey(added);
  return lines.some((line) => lineKey(line) === key)
    ? lines.map((line) =>
        lineKey(line) === key ? { ...line, quantity: line.quantity + added.quantity } : line,
      )
    : [...lines, added];
}

export function lineKey(line: CartLine): string {
  return [line.itemId, ...[...line.optionIds].sort()].join("|");
}
