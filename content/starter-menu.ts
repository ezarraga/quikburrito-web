import type { MenuCategory } from "@/lib/menu-types";

/**
 * Shown until Clover is connected. Real items, but only the ones we could
 * confirm on 2026-12-27 from the restaurant's DoorDash listing and its ordering
 * page (quikburritofountainhills.com). The full menu has more, the grouping is
 * ours, and in-store prices may differ. Prices are in dollars.
 */
const starter: Record<string, { name: string; price: number; description?: string }[]> = {
  Burritos: [
    {
      name: "Bandera Burrito",
      price: 17.5,
      description: "Choice of meat, rice, beans, cheese, pico, lettuce, queso fresco, queso blanco sauce.",
    },
  ],
  Bowls: [{ name: "Burrito Bowl", price: 16.5 }],
  Tacos: [
    { name: "Birria Tacos (3)", price: 16.99 },
    { name: "Street Tacos", price: 16.5 },
    { name: "2 Hard Shell Tacos", price: 16.5 },
  ],
  Favorites: [
    { name: "Quesadilla", price: 15 },
    { name: "Mini Chimmis", price: 15 },
  ],
};

export const starterMenu: MenuCategory[] = Object.entries(starter).map(([category, items]) => ({
  id: category.toLowerCase(),
  name: category,
  items: items.map(({ name, price, description }) => ({
    id: name,
    name,
    description: description ?? null,
    price: Math.round(price * 100),
    soldOut: false,
  })),
}));
