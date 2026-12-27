export type MenuOption = {
  id: string;
  name: string;
  /** In cents, added to the item's price. */
  price: number;
  soldOut: boolean;
};

/** A choice the customer makes about an item, such as the meat. Clover calls it a modifier group. */
export type OptionGroup = {
  id: string;
  name: string;
  min: number;
  max: number;
  options: MenuOption[];
};

export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  /** In cents. null when the price varies or isn't known. */
  price: number | null;
  soldOut: boolean;
  optionGroups: OptionGroup[];
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};
