import type { OrderHours } from "@/lib/order-hours";

/**
 * Everything on the site that isn't the menu. This is the file to edit when
 * the restaurant sends its details. `null` means "we don't know yet": the page
 * shows a plain "coming soon" line instead of an invented fact.
 */

export type Location = {
  name: string;
  address: string | null;
  phone: string | null;
  hours: { days: string; time: string }[] | null;
};

export type Site = {
  name: string;
  /** While true: shows the preview banner and asks search engines to stay away. */
  isPreview: boolean;
  tagline: string;
  intro: string;
  locations: Location[];
  story: string[] | null;
};

export const site: Site = {
  name: "Quik Burrito",
  isPreview: true,
  tagline: "Rolled tight. Ready quik.",
  intro: "Burritos, birria tacos, bowls and quesadillas in Fountain Hills, Arizona.",
  locations: [
    {
      name: "Fountain Hills",
      address: "16754 E Glenbrook Blvd, Fountain Hills, AZ 85268",
      phone: "(480) 306-6826",
      hours: [{ days: "Tuesday to Saturday", time: "9 am to 8 pm" }],
    },
  ],
  story: null,
};

/** When the site takes online orders. Keep it in step with the hours above. */
export const orderHours: OrderHours = {
  timeZone: "America/Phoenix",
  days: [2, 3, 4, 5, 6],
  opens: 9,
  closes: 20,
};

/** Every Order button on the site uses this one link. */
export const orderUrl = process.env.NEXT_PUBLIC_ORDER_URL || "/order";
