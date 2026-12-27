/** Small illustrations that stand in for food photos, picked by category name. */

const drawings = {
  burrito: (
    <g transform="rotate(-24 120 90)">
      <rect x="28" y="58" width="184" height="66" rx="33" fill="#f0cd90" />
      <path d="M28 96 a33 33 0 0 0 33 28 h118 a33 33 0 0 0 33-28Z" fill="#d6a258" />
      <path d="M118 54 l12 12 -8 14 12 14 -10 14 10 20 h48 a35 35 0 0 0 0-74Z" fill="#dbe3e6" />
      <path d="M134 66 l34 18 -44 10Z M124 108 l50-14 -30 34Z" fill="#fff" />
      <path d="M168 84 l44 8 -38 34Z" fill="#a3b1b7" />
      <ellipse cx="62" cy="78" rx="10" ry="6" fill="#a8622a" opacity=".5" />
      <ellipse cx="90" cy="100" rx="8" ry="5" fill="#a8622a" opacity=".5" />
    </g>
  ),
  bowl: (
    <>
      <ellipse cx="120" cy="74" rx="86" ry="30" fill="#8cc63f" />
      <circle cx="82" cy="62" r="20" fill="#fffaf0" />
      <circle cx="104" cy="54" r="18" fill="#fffaf0" />
      <circle cx="138" cy="56" r="19" fill="#d3341a" />
      <circle cx="166" cy="66" r="17" fill="#ffc629" />
      {[[112, 74], [128, 80], [98, 80], [144, 78]].map(([x, y]) => (
        <ellipse key={x} cx={x} cy={y} rx="10" ry="7" fill="#3a1a14" />
      ))}
      <path d="M30 78 h180 c0 50 -36 78 -90 78 s-90 -28 -90 -78Z" fill="#fff" />
      <path d="M120 156 c54 0 90 -28 90 -78 h-40 c0 44 -18 70 -50 78Z" fill="#d5dde0" />
    </>
  ),
  taco: (
    <>
      <path d="M38 124 c0 -58 38 -92 90 -92 s86 34 86 92Z" fill="#d99a3c" />
      <path d="M40 104 q2 -26 22 -28 q4 -24 26 -22 q14 -20 34 -10 q22 -10 34 10 q24 0 26 22 q20 6 18 32Z" fill="#8cc63f" />
      {[[74, 76], [112, 58], [150, 66], [180, 88]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="11" fill="#d3341a" />
      ))}
      <path d="M24 136 c0 -52 38 -80 88 -80 s88 28 88 80 q0 8 -8 8 h-160 q-8 0 -8 -8Z" fill="#f5cf7d" />
      <path d="M112 56 c50 0 88 28 88 80 q0 8 -8 8 h-34 c6 -40 -8 -72 -46 -88Z" fill="#e2ad50" />
    </>
  ),
  quesadilla: (
    <>
      <path d="M22 132 L112 28 q8 -8 18 -2 Q196 62 216 132Z" fill="#d6a258" />
      <path d="M26 124 q14 18 30 4 q16 20 34 2 q18 20 36 0 q18 18 36 -2 q18 16 50 -4 l4 16 H22Z" fill="#ffc629" />
      <path d="M22 122 L112 18 q8 -8 18 -2 Q196 52 216 122Z" fill="#f5cf7d" />
      {[[112, 52, 13, 7], [86, 88, 15, 8], [142, 84, 18, 9], [176, 106, 11, 6], [118, 108, 10, 5]].map(([x, y, rx, ry]) => (
        <ellipse key={x} cx={x} cy={y} rx={rx} ry={ry} fill="#a8622a" opacity=".55" />
      ))}
    </>
  ),
  breakfast: (
    <>
      <ellipse cx="112" cy="106" rx="92" ry="56" fill="#3b4246" />
      <ellipse cx="112" cy="98" rx="92" ry="54" fill="#6b757a" />
      <ellipse cx="112" cy="98" rx="78" ry="43" fill="#2b3033" />
      <path d="M190 74 l44 -30 q8 0 4 10 l-40 36Z" fill="#c92f17" />
      <path d="M52 98 q-2 -24 26 -26 q18 -16 40 -4 q34 -4 40 18 q18 20 -8 32 q-22 18 -48 8 q-46 6 -50 -28Z" fill="#fff" />
      <circle cx="104" cy="96" r="20" fill="#ffb300" />
      <circle cx="98" cy="90" r="6" fill="#ffe08a" />
    </>
  ),
  chips: (
    <>
      <path d="M46 98 L92 24 L124 98Z" fill="#f5cf7d" />
      <path d="M96 98 L142 30 L172 98Z" fill="#e2ad50" />
      <path d="M130 100 L190 48 L200 100Z" fill="#f5cf7d" />
      <path d="M34 92 h172 l-22 60 h-128Z" fill="#d3341a" />
      <path d="M150 92 h56 l-22 60 h-44Z" fill="#a82411" />
      <ellipse cx="120" cy="94" rx="40" ry="13" fill="#6ea52c" />
      <ellipse cx="112" cy="91" rx="20" ry="6" fill="#a5d64c" />
    </>
  ),
  drink: (
    <>
      <path d="M128 44 L146 6 L168 6" fill="none" stroke="#d3341a" strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M78 46 h84 l-10 112 h-64Z" fill="#fff" />
      <path d="M81 76 h78 l-7 82 h-64Z" fill="#f2583a" />
      <path d="M134 76 h25 l-7 82 h-24Z" fill="#c92f17" />
      <rect x="70" y="36" width="100" height="16" rx="8" fill="#d5dde0" />
    </>
  ),
};

function drawingFor(categoryName: string) {
  const name = categoryName.toLowerCase();
  if (/bowl|salad/.test(name)) return drawings.bowl;
  if (/breakfast/.test(name)) return drawings.breakfast;
  if (/taco|special/.test(name)) return drawings.taco;
  if (/quesadilla/.test(name)) return drawings.quesadilla;
  if (/chip|side|dip|extra/.test(name)) return drawings.chips;
  if (/drink|beverage|soda|water/.test(name)) return drawings.drink;
  return drawings.burrito;
}

export function FoodArt({ category }: { category: string }) {
  return (
    <svg viewBox="0 0 240 180" aria-hidden="true">
      {drawingFor(category)}
    </svg>
  );
}
