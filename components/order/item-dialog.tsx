"use client";

import { useEffect, useRef, useState } from "react";
import { choiceProblem, unitPrice, type CartLine } from "@/lib/cart";
import type { MenuItem, OptionGroup } from "@/lib/menu-types";
import { dollars } from "@/lib/money";
import { Quantity } from "./quantity";

type Props = {
  item: MenuItem;
  /** How many more items the order can hold. */
  room: number;
  onAdd: (line: CartLine) => void;
  onClose: () => void;
};

export function ItemDialog({ item, room, onAdd, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [optionIds, setOptionIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [problem, setProblem] = useState<string | null>(null);

  useEffect(() => dialog.current?.showModal(), []);

  function toggle(group: OptionGroup, id: string) {
    setProblem(null);
    if (isPickOne(group)) {
      const others = group.options.map((option) => option.id);
      setOptionIds([...optionIds.filter((chosen) => !others.includes(chosen)), id]);
    } else {
      setOptionIds(optionIds.includes(id) ? optionIds.filter((chosen) => chosen !== id) : [...optionIds, id]);
    }
  }

  function submit(event: React.FormEvent) {
    event.preventDefault();
    const found = room < 1 ? "Your order is full. Call us for a bigger one." : choiceProblem(item, optionIds);
    if (found) setProblem(found);
    else onAdd({ itemId: item.id, optionIds, quantity });
  }

  return (
    <dialog ref={dialog} className="item-dialog" aria-labelledby="item-name" onClose={onClose}>
      <form onSubmit={submit}>
        <div className="item-dialog-body">
          <h2 id="item-name">{item.name}</h2>
          {item.description && <p>{item.description}</p>}
          {item.optionGroups.map((group) => (
            <fieldset key={group.id}>
              <legend>
                {group.name} <small>{rule(group)}</small>
              </legend>
              {group.options.map((option) => {
                const checked = optionIds.includes(option.id);
                const count = group.options.filter(({ id }) => optionIds.includes(id)).length;
                const full = !isPickOne(group) && !checked && count >= group.max;
                return (
                  <label key={option.id}>
                    <input
                      type={isPickOne(group) ? "radio" : "checkbox"}
                      name={group.id}
                      checked={checked}
                      disabled={option.soldOut || full}
                      onChange={() => toggle(group, option.id)}
                    />
                    <span>{option.name}</span>
                    <span>{option.soldOut ? "Sold out" : option.price > 0 && `+${dollars(option.price)}`}</span>
                  </label>
                );
              })}
            </fieldset>
          ))}
        </div>
        <div className="item-dialog-foot">
          <p role="alert" className="problem">
            {problem}
          </p>
          <Quantity label={item.name} value={quantity} max={Math.max(room, 1)} onChange={setQuantity} />
          <button type="button" className="button quiet" onClick={() => dialog.current?.close()}>
            Cancel
          </button>
          <button className="button">Add {dollars(unitPrice(item, optionIds) * quantity)}</button>
        </div>
      </form>
    </dialog>
  );
}

function isPickOne(group: OptionGroup) {
  return group.min === 1 && group.max === 1;
}

function rule({ min, max, options }: OptionGroup) {
  if (min === max) return `Choose ${min}`;
  if (min > 0) return `Choose at least ${min}`;
  return max < options.length ? `Optional, up to ${max}` : "Optional";
}
