export type OrderHours = {
  timeZone: string;
  /** 0 is Sunday. */
  days: number[];
  /** Hours on a 24-hour clock, in the restaurant's time zone. */
  opens: number;
  closes: number;
};

export function isOpen(hours: OrderHours, now: Date): boolean {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: hours.timeZone,
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(now);
  const part = (type: string) => parts.find((p) => p.type === type)!.value;
  const day = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(part("weekday"));
  const hour = Number(part("hour"));
  return hours.days.includes(day) && hour >= hours.opens && hour < hours.closes;
}
