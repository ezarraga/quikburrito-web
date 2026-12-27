const line = {
  width: 28,
  height: 28,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

export function PinIcon() {
  return (
    <svg {...line}>
      <path d="M12 22c4-5 7-8.5 7-12.5a7 7 0 0 0-14 0C5 13.5 8 17 12 22Z" />
      <circle cx="12" cy="9.5" r="2.5" />
    </svg>
  );
}

export function BagIcon() {
  return (
    <svg {...line}>
      <path d="M5 8h14l1 13H4L5 8Z" />
      <path d="M8.5 11V6.5a3.5 3.5 0 0 1 7 0V11" strokeLinecap="round" />
    </svg>
  );
}
