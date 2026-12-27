import type { MenuCategory } from "../lib/menu-types";

/**
 * Shown until Clover is connected. Copied on 2026-12-27 from the Fountain Hills
 * online ordering page (quikburritofountainhills.com), with spelling and
 * punctuation tidied. Online prices may differ from in-store. Prices are in dollars.
 */
const starter: Record<string, { name: string; price: number; description?: string }[]> = {
  "Breakfast Menu": [
    {
      name: "Breakfast Burrito",
      price: 14.75,
      description: "Eggs, beans, potatoes, cheese and pico, with chorizo, bacon, ham, sausage or machaca.",
    },
    {
      name: "Pork Mania",
      price: 16,
      description: "Eggs, chorizo, bacon, ham, sausage, cheese, potato, pico and beans.",
    },
    {
      name: "Breakfast Chimichanga",
      price: 16,
      description: "Choice of meat, eggs, potatoes, pico and cheese.",
    },
    {
      name: "Taterrito",
      price: 16,
      description: "Choice of meat, eggs, tater tots, pico, beans, cheese, avocado and QB sauce.",
    },
    {
      name: "Breakfast Quesadilla",
      price: 15,
      description: "Choice of meat, eggs and cheese.",
    },
    {
      name: "Chilaquiles Bowl",
      price: 17,
      description: "Choice of meat, green or red sauce, eggs, cheese, beans, guac and sour cream, topped with queso fresco.",
    },
  ],
  Burritos: [
    {
      name: "Phoenix Burrito",
      price: 17.5,
      description: "Steak, onions, french fries, pico, cheese, lettuce, guac, queso blanco sauce, rice and beans.",
    },
    {
      name: "Bandera Burrito",
      price: 17.5,
      description: "Choice of meat, rice, beans, cheese, pico, lettuce, queso fresco and queso blanco sauce.",
    },
    {
      name: "Wet Chimichanga",
      price: 17.5,
      description: "Choice of meat, rice, beans, cheese, pico, lettuce, queso fresco, sour cream, and red or green sauce.",
    },
    {
      name: "Shrimp Burrito",
      price: 17.5,
      description: "Rice, beans, shrimp, cabbage, cheese, pico, corn, bell pepper and queso blanco sauce.",
    },
    {
      name: "Diablo Verde Burrito",
      price: 17.5,
      description: "Steak, green chile, pork, onions, lettuce, serranos, pico, cheese, rice and beans.",
    },
    {
      name: "Meat Lovers Burrito",
      price: 17.5,
      description: "Rice, beans, steak, chicken, carnitas, ham, bacon, chorizo, lettuce, cheese and pico.",
    },
  ],
  "Signature Burritos": [
    {
      name: "Regular Burrito",
      price: 14.5,
      description: "Rice, beans, lettuce, cheese and pico.",
    },
    {
      name: "Surf & Turf Burrito",
      price: 17.5,
      description: "Steak, shrimp, cabbage, cheese, pico, bell pepper, corn, rice, beans and queso blanco sauce.",
    },
    {
      name: "Birria Burrito",
      price: 17.5,
      description: "Birria beef, beans, cilantro, onions and cheese, with a side of consome.",
    },
    {
      name: "Chile Relleno",
      price: 17.5,
      description: "Stuffed poblano pepper, rice, beans, lettuce, pico, red sauce and sour cream.",
    },
    {
      name: "Azteca Burrito",
      price: 16.5,
      description: "Steak, chorizo, eggs, pico, beans and potato.",
    },
    {
      name: "Chilaquiles Burrito",
      price: 16.5,
      description: "Choice of meat, pico, green or red sauce, eggs, cheese, beans and sour cream.",
    },
    {
      name: "Savs Burrito",
      price: 15,
      description: "Eggs, potatoes, tortilla chips, pico, cheese and protein.",
    },
  ],
  "House Specials": [
    { name: "Street Tacos", price: 16.5 },
    { name: "2 Tacodillas", price: 16.5 },
    { name: "2 Hardshell Tacos", price: 16.5 },
    { name: "Burrito Bowl", price: 16.5 },
    { name: "Quesadilla", price: 15 },
    { name: "Rolled Tacos", price: 16 },
    { name: "Papas Con Carne", price: 16.99 },
    { name: "3 Taco Birrias", price: 16.99 },
    { name: "Shrimp Tacos", price: 16.99 },
    { name: "Mini Chimis", price: 15 },
    { name: "Enchiladas Suizas", price: 16.5 },
    { name: "Pizza Birria", price: 28 },
  ],
  Sides: [
    { name: "Chips and Salsa", price: 5.5 },
    { name: "Chips and Guac", price: 6.5 },
    { name: "Side of Rice", price: 4.5 },
    { name: "Side of Beans", price: 4.5 },
  ],
  Drinks: [
    { name: "Horchata", price: 5 },
    { name: "24 oz Fountain Drink", price: 2.99 },
    { name: "Jarritos", price: 3.99 },
    { name: "Mexican Coke", price: 5 },
  ],
};

export const starterMenu: MenuCategory[] = Object.entries(starter).map(([category, items]) => ({
  id: category.toLowerCase().replaceAll(" ", "-"),
  name: category,
  items: items.map(({ name, price, description }) => ({
    id: name,
    name,
    description: description ?? null,
    price: Math.round(price * 100),
    soldOut: false,
    optionGroups: [],
  })),
}));
