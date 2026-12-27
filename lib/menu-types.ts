export type MenuItem = {
  id: string;
  name: string;
  description: string | null;
  /** In cents. null when the price varies or isn't known. */
  price: number | null;
  soldOut: boolean;
};

export type MenuCategory = {
  id: string;
  name: string;
  items: MenuItem[];
};
