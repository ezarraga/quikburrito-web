const format = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

/** 1750 becomes "$17.50". */
export const dollars = (cents: number) => format.format(cents / 100);
